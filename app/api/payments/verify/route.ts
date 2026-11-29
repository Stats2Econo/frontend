import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { fulfillOrder } from "@/lib/payments";

export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const orderId = body?.razorpay_order_id;
  const paymentId = body?.razorpay_payment_id;
  const signature = body?.razorpay_signature;

  if (typeof orderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string") {
    return NextResponse.json({ error: "Invalid payment response." }, { status: 400 });
  }

  if (!verifyPaymentSignature(orderId, paymentId, signature)) {
    return NextResponse.json({ error: "Payment signature mismatch." }, { status: 400 });
  }

  const payment = await queryOne<{ user_id: string | null }>(
    "select user_id from payments where razorpay_order_id = $1",
    [orderId],
  );

  if (!payment || payment.user_id !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  try {
    await fulfillOrder(orderId, paymentId, signature);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("verify failed", err);
    return NextResponse.json({ error: "Could not activate your enrollment." }, { status: 500 });
  }
}
