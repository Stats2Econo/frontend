import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { getPublishedCourses } from "@/lib/courses";
import { formatDate } from "@/lib/format";
import Price from "@/app/components/Price";
import type { Course } from "@/lib/types";

export const metadata: Metadata = {
  title: "Fee Details",
  description: "Course fees for Stats2Econo's live online statistics and econometrics courses.",
};

/**
 * Notes shown under the fee table. EDIT THESE: they are starting points
 * written from what the rest of the site already says.
 */
const NOTES: React.ReactNode[] = [
  "Fees are shown in Indian Rupees (INR) for visitors in India and in US Dollars (USD) for everyone else. Stats2Econo covers the applicable taxes on behalf of participants, so the fee shown is the amount you pay.",
  "Fees are paid securely online through Razorpay (UPI, cards, net banking and wallets) from the course page. Your course unlocks in your dashboard as soon as the payment is confirmed.",
  "Free courses need no payment: sign in and click Enroll on the course page.",
  <>
    Fees are not refundable, adjustable or transferable once you have been admitted to a program, except when a program
    is called off. See the{" "}
    <Link href="/terms-of-use-and-refund-policy" className="font-medium text-brand hover:underline">
      Terms of Use &amp; Refund Policy
    </Link>
    .
  </>,
  <>
    For institutional or group training, or any question about fees,{" "}
    <Link href="/#connect" className="font-medium text-brand hover:underline">
      contact us
    </Link>
    .
  </>,
];

function courseDates(course: Course) {
  if (course.start_date && course.end_date) return `${formatDate(course.start_date)} – ${formatDate(course.end_date)}`;
  if (course.start_date) return `Starts ${formatDate(course.start_date)}`;
  return null;
}

export default async function FeeDetailsPage() {
  const courses = await getPublishedCourses();

  return (
    <div className="flex-1 bg-[#fafafa]">
      <div className="mx-auto max-w-5xl px-6 py-12 md:py-16">
        <div className="eyebrow">Fees</div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Fee Details</h1>
        <p className="mt-4 max-w-3xl leading-relaxed text-zinc-700">
          We keep our fees as low as possible so that as many students, scholars and professionals as possible can learn
          applied statistics and econometrics. Here is the current fee for each course.
        </p>

        {courses.length === 0 ? (
          <div className="card mt-10 px-6 py-12 text-center text-zinc-600">
            Fees for upcoming courses will be published here soon.
          </div>
        ) : (
          <>
            {/* Desktop / tablet: table */}
            <div className="card mt-10 hidden overflow-hidden sm:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3">Course</th>
                    <th scope="col" className="px-5 py-3">Software</th>
                    <th scope="col" className="px-5 py-3">Format</th>
                    <th scope="col" className="px-5 py-3 text-right">Fee</th>
                    <th scope="col" className="px-5 py-3"><span className="sr-only">Details</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {courses.map((course) => (
                    <tr key={course.id} className="align-top">
                      <td className="px-5 py-4">
                        <Link href={`/courses/${course.slug}`} className="font-medium text-ink hover:text-brand">
                          {course.title}
                        </Link>
                        {!course.enrollment_open && (
                          <span className="badge ml-2 bg-zinc-100 text-zinc-600">Enrollment closed</span>
                        )}
                        {courseDates(course) && (
                          <div className="mt-1 text-xs text-zinc-500">{courseDates(course)}</div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-zinc-700">{course.software || "—"}</td>
                      <td className="px-5 py-4 text-zinc-700">
                        <div>{course.mode}</div>
                        {course.duration && <div className="text-xs text-zinc-500">{course.duration}</div>}
                      </td>
                      <td className="px-5 py-4 text-right text-base font-semibold whitespace-nowrap text-ink tabular-nums">
                        <Price inr={course.price_inr} usd={course.price_usd} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link href={`/courses/${course.slug}`} className="btn-secondary btn-sm whitespace-nowrap">
                          View course
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile: cards */}
            <ul className="mt-8 space-y-3 sm:hidden">
              {courses.map((course) => (
                <li key={course.id}>
                  <Link href={`/courses/${course.slug}`} className="card flex items-start gap-4 p-5">
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-ink">{course.title}</div>
                      <div className="mt-1 text-xs text-zinc-500">
                        {[course.software, course.mode, course.duration].filter(Boolean).join(" · ")}
                      </div>
                      {courseDates(course) && <div className="mt-0.5 text-xs text-zinc-500">{courseDates(course)}</div>}
                      {!course.enrollment_open && (
                        <span className="badge mt-2 bg-zinc-100 text-zinc-600">Enrollment closed</span>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-ink tabular-nums"><Price inr={course.price_inr} usd={course.price_usd} /></div>
                      <ArrowRight className="mt-2 ml-auto h-4 w-4 text-zinc-400" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <section aria-labelledby="fee-notes" className="card mt-10 p-6 sm:p-8">
          <h2 id="fee-notes" className="flex items-center gap-2 text-lg font-semibold text-ink">
            <Info className="h-5 w-5 text-brand" /> Good to know
          </h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-zinc-700 marker:text-brand">
            {NOTES.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
