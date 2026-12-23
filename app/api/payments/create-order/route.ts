import { NextResponse, type NextRequest } from "next/server";
import { getProfile } from "@/lib/auth";
import { query, queryOne } from "@/lib/db";
import { createRazorpayOrder } from "@/lib/razorpay";
import type { Course } from "@/lib/types";

export async function POST(request: NextRequest) {
  const profile = await getProfile();
  if (!profile) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  if (!profile.profile_completed) {
    return NextResponse.json({ error: "Please complete your profile first." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const courseId = typeof body?.courseId === "string" ? body.courseId : null;
  const wantsUsd = body?.currency === "USD";
  if (!courseId) {
    return NextResponse.json({ error: "Invalid course." }, { status: 400 });
  }

  // Price always comes from the database, never from the browser.
  const course = await queryOne<
    Pick<Course, "id" | "title" | "price_inr" | "price_usd" | "is_published" | "enrollment_open">
  >(
    "select id, title, price_inr, price_usd, is_published, enrollment_open from courses where id::text = $1",
    [courseId],
  );

  if (!course || !course.is_published) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  if (!course.enrollment_open) {
    return NextResponse.json({ error: "Enrollment for this course is closed." }, { status: 400 });
  }

  const existing = await queryOne<{ status: string }>(
    "select status from enrollments where user_id = $1 and course_id = $2",
    [profile.id, course.id],
  );

  if (existing?.status === "active") {
    return NextResponse.json({ enrolled: true });
  }
  if (existing?.status === "revoked") {
    return NextResponse.json(
      { error: "Your access to this course was revoked. Please contact the instructor." },
      { status: 403 },
    );
  }

  if (course.price_inr === 0) {
    try {
      await query(
        `insert into enrollments (user_id, course_id, status, source)
         values ($1, $2, 'active', 'free') on conflict (user_id, course_id) do nothing`,
        [profile.id, course.id],
      );
    } catch (err) {
      console.error("free enrollment failed", err);
      return NextResponse.json({ error: "Could not enroll. Please try again." }, { status: 500 });
    }
    return NextResponse.json({ enrolled: true });
  }

  // The browser only picks the currency; the amount always comes from the database.
  // USD is used only when it was requested and the course has a USD price.
  const currency: "INR" | "USD" = wantsUsd && course.price_usd != null ? "USD" : "INR";
  const price = currency === "USD" ? (course.price_usd as number) : course.price_inr;
  const amount = Math.round(price * 100);
  try {
    const order = await createRazorpayOrder({
      amount,
      currency,
      receipt: `s2e_${Date.now()}`,
      notes: { user_id: profile.id, course_id: course.id, email: profile.email },
    });

    await query(
      `insert into payments (user_id, user_email, course_id, course_title, amount, currency, razorpay_order_id, status)
       values ($1, $2, $3, $4, $5, $6, $7, 'created')`,
      [profile.id, profile.email, course.id, course.title, amount, currency, order.id],
    );

    return NextResponse.json({
      orderId: order.id,
      amount,
      currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      prefill: {
        name: profile.full_name ?? "",
        email: profile.email,
        contact: profile.phone ?? "",
      },
    });
  } catch (err) {
    console.error("create-order failed", err);
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 500 });
  }
}
