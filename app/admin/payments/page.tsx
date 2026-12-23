import type { Metadata } from "next";
import Link from "next/link";
import { query } from "@/lib/db";
import { formatDateTime, formatPaise } from "@/lib/format";
import type { Payment } from "@/lib/types";
import PaymentStatus from "@/app/components/PaymentStatus";
import { EmptyRow, PageHeader, Table, Td, Th } from "../ui";

export const metadata: Metadata = { title: "Payments" };

const FILTERS = [
  ["paid", "Paid"],
  ["created", "Pending"],
  ["failed", "Failed"],
  ["all", "All"],
] as const;

export default async function AdminPaymentsPage(props: PageProps<"/admin/payments">) {
  const searchParams = await props.searchParams;
  const status = typeof searchParams.status === "string" ? searchParams.status : "paid";

  const payments =
    status === "all"
      ? await query<Payment>("select * from payments order by created_at desc limit 500")
      : await query<Payment>("select * from payments where status = $1 order by created_at desc limit 500", [status]);
  // INR and USD are totalled separately, never added together.
  const paid = payments.filter((p) => p.status === "paid");
  const totalFor = (currency: string) => paid.filter((p) => p.currency === currency).reduce((s, p) => s + p.amount, 0);
  const totals = (["INR", "USD"] as const)
    .map((currency) => ({ currency, amount: totalFor(currency) }))
    .filter((t) => t.amount > 0);

  return (
    <div>
      <PageHeader
        title="Payments"
        description="Razorpay orders created from the website. Pending orders are checkouts that were opened but not completed."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md bg-zinc-100 p-1 text-xs font-medium">
          {FILTERS.map(([key, label]) => (
            <Link
              key={key}
              href={`/admin/payments?status=${key}`}
              className={`rounded px-3 py-1.5 ${status === key ? "bg-white text-brand shadow-xs" : "text-zinc-600 hover:text-zinc-900"}`}
            >
              {label}
            </Link>
          ))}
        </div>
        {totals.length > 0 && (
          <div className="text-sm text-zinc-600">
            Total collected:{" "}
            {totals.map((t, i) => (
              <span key={t.currency}>
                {i > 0 && " · "}
                <span className="font-semibold text-ink tabular-nums">{formatPaise(t.amount, t.currency)}</span>
                <span className="text-zinc-500"> ({t.currency})</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <Table minWidth={960}>
        <thead>
          <tr>
            <Th>Date</Th>
            <Th>Student</Th>
            <Th>Course</Th>
            <Th>Amount</Th>
            <Th>Status</Th>
            <Th>Razorpay order / payment</Th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id}>
              <Td className="whitespace-nowrap text-zinc-500">{formatDateTime(p.created_at)}</Td>
              <Td>
                {p.user_id ? (
                  <Link href={`/admin/users/${p.user_id}`} className="text-brand hover:underline">{p.user_email}</Link>
                ) : (
                  p.user_email
                )}
              </Td>
              <Td>{p.course_title}</Td>
              <Td className="tabular-nums">{formatPaise(p.amount, p.currency)}</Td>
              <Td><PaymentStatus status={p.status} /></Td>
              <Td className="font-mono text-xs text-zinc-500">
                <div>{p.razorpay_order_id}</div>
                <div>{p.razorpay_payment_id ?? "—"}</div>
              </Td>
            </tr>
          ))}
          {payments.length === 0 && <EmptyRow colSpan={6}>No payments found.</EmptyRow>}
        </tbody>
      </Table>
    </div>
  );
}
