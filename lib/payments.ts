import "server-only";
import { transaction } from "@/lib/db";

/**
 * Marks a Razorpay order as paid and grants course access.
 * Idempotent: safe to call from both the browser verification and the webhook.
 */
export async function fulfillOrder(orderId: string, paymentId: string, signature?: string) {
  return transaction(async (db) => {
    const { rows } = await db.query<{ id: string; user_id: string | null; course_id: string | null; status: string }>(
      "select id, user_id, course_id, status from payments where razorpay_order_id = $1 for update",
      [orderId],
    );
    const payment = rows[0];
    if (!payment) return { ok: false as const, reason: "unknown_order" };

    if (payment.status !== "paid") {
      await db.query(
        `update payments
            set status = 'paid', razorpay_payment_id = $2, razorpay_signature = coalesce($3, razorpay_signature)
          where id = $1`,
        [payment.id, paymentId, signature ?? null],
      );
    }

    if (payment.user_id && payment.course_id) {
      await db.query(
        `insert into enrollments (user_id, course_id, payment_id, status, source)
         values ($1, $2, $3, 'active', 'payment')
         on conflict (user_id, course_id)
         do update set payment_id = excluded.payment_id, status = 'active', source = 'payment'`,
        [payment.user_id, payment.course_id, payment.id],
      );
    }

    return { ok: true as const, userId: payment.user_id, courseId: payment.course_id };
  });
}
