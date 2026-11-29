"use server";

import { dbReady, query } from "@/lib/db";
import type { FormState } from "@/lib/types";

export async function sendContactMessage(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const get = (key: string, max: number) => String(formData.get(key) ?? "").trim().slice(0, max);

  // Hidden honeypot field: real visitors leave it empty.
  if (get("company", 200)) return { ok: true };

  const message = {
    first_name: get("firstName", 100),
    last_name: get("lastName", 100),
    email: get("email", 320),
    subject: get("subject", 300),
    message: get("message", 5000),
  };

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email)) {
    return { error: "Please enter a valid email address." };
  }
  if (!(await dbReady())) return { error: "The contact form is not available right now." };

  try {
    await query(
      "insert into contact_messages (first_name, last_name, email, subject, message) values ($1, $2, $3, $4, $5)",
      [message.first_name, message.last_name, message.email, message.subject, message.message],
    );
  } catch (err) {
    console.error("contact message failed", err);
    return { error: "Could not send your message. Please email us instead." };
  }

  return { ok: true };
}
