import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowDown, ShieldCheck } from "lucide-react";
import { getCourseBySlug, isUserEnrolled } from "@/lib/courses";
import { getProfile } from "@/lib/auth";
import { formatDate, formatPrice, getCourseImage } from "@/lib/format";
import { getCourseReviews, summarize } from "@/lib/reviews";
import ReviewCard from "@/app/components/ReviewCard";
import RatingSummary from "@/app/components/RatingSummary";
import Stars from "@/app/components/Stars";
import EnrollButton from "./EnrollButton";

/* Palette: green hero with arch, navy payment slip, green call-to-action, light blue-grey page. */
const HERO = "#1f3b29";
const NAVY = "#0f1d3d";
const GREEN = "#2e7d4f";
const PAGE = "#e9eef5";
const MUTED = "#4a5b75";

const CTA_CLASS =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2e7d4f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#256a41] disabled:cursor-not-allowed disabled:opacity-60";

export async function generateMetadata(props: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const course = await getCourseBySlug(slug);
  return course ? { title: course.title, description: course.short_description } : {};
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-lg font-bold" style={{ color: GREEN }}>
      {children}
    </h2>
  );
}

function Divider() {
  return <hr className="border-t" style={{ borderColor: "#c9d3e0" }} />;
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5 text-sm leading-relaxed" style={{ color: NAVY }}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: GREEN }} />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default async function CoursePage(props: PageProps<"/courses/[slug]">) {
  const { slug } = await props.params;
  const course = await getCourseBySlug(slug);
  if (!course || !course.is_published) notFound();

  const [profile, reviews] = await Promise.all([getProfile(), getCourseReviews(course.id)]);
  const enrolled = profile ? await isUserEnrolled(profile.id, course.id) : false;
  const rating = summarize(reviews);
  const hasReviews = reviews.length > 0;
  const imageSrc = getCourseImage(course);

  const batchDates = course.start_date
    ? `${formatDate(course.start_date)}${course.end_date ? ` – ${formatDate(course.end_date)}` : ""}`
    : "";

  // Facts shown on the slip. Empty values are dropped so nothing blank appears.
  const slipFacts = [
    { label: "Format", value: course.mode },
    { label: "Software", value: course.software },
    { label: "Duration", value: course.duration },
    { label: "Schedule", value: course.schedule, wide: true },
    { label: "Batch dates", value: batchDates, wide: true },
  ].filter((f) => f.value);

  return (
    <div className="flex-1" style={{ backgroundColor: PAGE }}>
      {/* ───────────────────────── Green hero with arch ───────────────────────── */}
      <section className="relative overflow-hidden pb-24 pt-10 text-white md:pb-28 md:pt-12" style={{ backgroundColor: HERO }}>
        <div className="relative mx-auto max-w-6xl px-6">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All courses
          </Link>

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {course.software && (
                <span className="rounded-md bg-white px-3 py-1 text-xs font-bold tracking-wide" style={{ color: HERO }}>
                  {course.software}
                </span>
              )}
              <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{course.title}</h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{course.short_description}</p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl" style={{ backgroundColor: "#0f1f15" }}>
                <Image
                  src={imageSrc}
                  alt={course.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Arch: its curve meets the page background, and the payment slip starts directly beneath it. */}
        <div aria-hidden className="absolute right-0 bottom-0 left-0" style={{ lineHeight: 0 }}>
          <svg
            viewBox="0 0 1440 70"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
            style={{ display: "block", width: "100%", height: "70px" }}
          >
            <path d="M0,70 L0,12 C360,66 1080,66 1440,12 L1440,70 Z" fill={PAGE} />
          </svg>
        </div>
      </section>

      {/* ───────────────────────── Body: content + slip ───────────────────────── */}
      {/* Desktop: the slip is sticky inside this grid, so it stays locked while the content scrolls and releases at the footer. */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-12 px-6 pb-0 lg:grid-cols-[minmax(0,1fr)_390px]">
        {/* Scrolling content */}
        <div className="min-w-0 space-y-12 pt-12 pb-16 lg:pt-16">
          {course.overview && (
            <section className="space-y-4">
              <SectionHeading>Overview</SectionHeading>
              <div className="whitespace-pre-line text-base leading-relaxed" style={{ color: NAVY }}>
                {course.overview}
              </div>
            </section>
          )}

          <Divider />

          <section className="grid gap-10 sm:grid-cols-2">
            {course.prerequisites && (
              <div className="space-y-3">
                <SectionHeading>Prerequisites</SectionHeading>
                <p className="whitespace-pre-line text-sm leading-relaxed" style={{ color: NAVY }}>
                  {course.prerequisites}
                </p>
              </div>
            )}
            <div className="space-y-3">
              <SectionHeading>Delivery</SectionHeading>
              <p className="text-sm leading-relaxed" style={{ color: NAVY }}>
                {course.mode}
                {course.schedule && <> · {course.schedule}</>}
              </p>
            </div>
          </section>

          <Divider />

          <section className="space-y-4">
            <SectionHeading>Module lead</SectionHeading>
            <div className="flex items-start gap-5">
              {/* Initials placeholder until a real instructor photo is available. */}
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white"
                style={{ backgroundColor: NAVY }}
                aria-hidden
              >
                MA
              </div>
              <div className="space-y-1">
                <p className="font-semibold" style={{ color: NAVY }}>
                  Dr. Mohamad Aslam
                </p>
                <p className="text-sm" style={{ color: MUTED }}>
                  Lead instructor, {course.software || "Stats2Econo"} programme
                </p>
                {course.lead_bio && (
                  <p className="whitespace-pre-line pt-2 text-sm leading-relaxed" style={{ color: NAVY }}>
                    {course.lead_bio}
                  </p>
                )}
              </div>
            </div>
          </section>

          {(course.key_outcomes.length > 0 || course.desired_skills.length > 0) && (
            <>
              <Divider />
              <section className="grid gap-10 sm:grid-cols-2">
                {course.key_outcomes.length > 0 && (
                  <div className="space-y-3">
                    <SectionHeading>Key outcomes</SectionHeading>
                    <BulletList items={course.key_outcomes} />
                  </div>
                )}
                {course.desired_skills.length > 0 && (
                  <div className="space-y-3">
                    <SectionHeading>Desired skills</SectionHeading>
                    <BulletList items={course.desired_skills} />
                  </div>
                )}
              </section>
            </>
          )}

          {course.syllabus.length > 0 && (
            <>
              <Divider />
              <section className="space-y-6">
                <SectionHeading>Lecture programme</SectionHeading>
                <ol className="relative space-y-7 border-l-2 pl-8" style={{ borderColor: "#c9d3e0" }}>
                  {course.syllabus.map((item, i) => (
                    <li key={i} className="relative">
                      <span
                        className="absolute -left-[41px] top-1 h-4 w-4 rounded-full border-4"
                        style={{ backgroundColor: PAGE, borderColor: GREEN }}
                        aria-hidden
                      />
                      <p className="text-xs font-semibold tracking-wider" style={{ color: GREEN }}>
                        WK {String(i + 1).padStart(2, "0")}
                      </p>
                      <p className="mt-1 text-base font-semibold" style={{ color: NAVY }}>
                        {item}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            </>
          )}

          {(course.assessment || course.further_reading.length > 0) && (
            <>
              <Divider />
              <section className="grid gap-10 sm:grid-cols-2">
                {course.assessment && (
                  <div className="space-y-3">
                    <SectionHeading>Assessment</SectionHeading>
                    <p className="whitespace-pre-line text-sm leading-relaxed" style={{ color: NAVY }}>
                      {course.assessment}
                    </p>
                  </div>
                )}
                {course.further_reading.length > 0 && (
                  <div className="space-y-3">
                    <SectionHeading>Further reading</SectionHeading>
                    <ul className="space-y-2.5 text-sm italic leading-relaxed" style={{ color: MUTED }}>
                      {course.further_reading.map((item, i) => (
                        <li key={i}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </>
          )}

          {hasReviews && (
            <>
              <Divider />
              <section id="reviews" className="scroll-mt-24 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SectionHeading>Student reviews</SectionHeading>
                  <p className="flex items-center gap-2 text-sm" style={{ color: MUTED }}>
                    <Stars rating={rating.average} size={16} />
                    <span className="font-semibold" style={{ color: NAVY }}>{rating.average.toFixed(1)}</span>
                    out of 5 · {rating.count} review{rating.count === 1 ? "" : "s"}
                  </p>
                </div>
                <ul className="grid gap-5 sm:grid-cols-2">
                  {reviews.map((review) => (
                    <li key={review.id}>
                      <ReviewCard review={review} />
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </div>

        {/* Payment slip. Desktop: sticky, starts right under the arch and stays locked until the grid (content) ends at the footer. Mobile: full width after the content, just above the footer. */}
        <aside
          id="payment-slip"
          className={`-mx-6 lg:sticky lg:top-20 lg:-mt-4 lg:mx-0 lg:self-start ${
            hasReviews
              ? "lg:max-h-[calc(100dvh-5rem)] lg:overflow-y-auto lg:pb-6 lg:[scrollbar-width:thin]"
              : "lg:h-[calc(100dvh-5rem)]"
          }`}
        >
          <div
            className={`flex flex-col rounded-none p-6 text-white shadow-none lg:rounded-t-2xl lg:p-7 lg:shadow-xl ${
              hasReviews ? "" : "h-full overflow-y-auto lg:rounded-b-none"
            }`}
            style={{ backgroundColor: NAVY }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-white/60">Course fee</p>
                <p className="mt-1 text-4xl font-bold tracking-tight">{formatPrice(course.price_inr)}</p>
              </div>
              {course.enrollment_open ? (
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
                  Open
                </span>
              ) : (
                <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
                  Closed
                </span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-white/15 pt-5">
              {course.assessment_short && (
                <div>
                  <p className="text-xs text-white/60">Assessment</p>
                  <p className="mt-1 text-sm font-semibold leading-snug">{course.assessment_short}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-white/60">Awarding body</p>
                <p className="mt-1 text-sm font-semibold leading-snug">Stats2Econo</p>
              </div>
              {slipFacts.map(({ label, value, wide }) => (
                <div key={label} className={wide ? "col-span-2" : ""}>
                  <p className="text-xs text-white/60">{label}</p>
                  <p className="mt-1 text-sm font-semibold leading-snug">{value}</p>
                </div>
              ))}
            </div>

            {/* Register / pay action sits at the bottom of the slip. */}
            <div className="mt-auto pt-6">
              <EnrollButton
                courseId={course.id}
                slug={course.slug}
                title={course.title}
                isFree={course.price_inr === 0}
                isLoggedIn={Boolean(profile)}
                profileCompleted={Boolean(profile?.profile_completed)}
                enrolled={enrolled}
                enrollmentOpen={course.enrollment_open}
                buttonClassName={CTA_CLASS}
              />

              {course.brochure_url && (
                <a
                  href={course.brochure_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <ArrowDown className="h-4 w-4" /> Download course brochure (PDF)
                </a>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-white/60">
              <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />
              <span>
                Secured by Razorpay. View the{" "}
                <Link href="/terms-of-use-and-refund-policy" className="underline hover:text-white">
                  refund policy
                </Link>
                .
              </span>
            </p>
          </div>

          {/* Reviews summary sits directly below the payment slip. */}
          {hasReviews && <RatingSummary summary={rating} />}
        </aside>
      </div>
    </div>
  );
}
