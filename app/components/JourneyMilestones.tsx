import Image from "next/image";
import { Award, CalendarDays, MapPin } from "lucide-react";

interface Photo {
  src: string;
  alt: string;
}

interface Milestone {
  year: string;
  dates: string;
  place: string;
  title: string;
  body: string;
  recognition?: string[];
  photo: Photo;
  /** Optional second photo, overlapping the corner of the main one on larger screens. */
  inset?: Photo;
}

const MILESTONES: Milestone[] = [
  {
    year: "2020",
    dates: "29 Feb – 1 Mar 2020",
    place: "Akal University, Talwandi Sabo (Bathinda)",
    title: "Our first national NSSO data workshop",
    body: "We organised training on ‘NSSO Unit Level Data Extraction using Nation Wide Household Surveys with STATA Software’ at the Department of Economics. Around thirty faculty members and research scholars from eight states took part, and it showed us that the gap in applied research skills was not limited to one region.",
    recognition: ["Certificate of Appreciation for organising the training"],
    photo: { src: "/gallery/akal-university.jpg", alt: "Participants working on laptops during the NSSO workshop at Akal University" },
    inset: { src: "/gallery/cohort-group.jpg", alt: "Group photo of participants and faculty at the Akal University workshop" },
  },
  {
    year: "2022",
    dates: "2022",
    place: "Punjabi University, Patiala",
    title: "NSSO unit level data for Ph.D. scholars",
    body: "Hands-on sessions on NSSO unit level data utilisation for Ph.D. students: extracting, merging and weighting large national survey data in STATA, one step at a time on the participants’ own laptops.",
    photo: { src: "/journey/punjabi-university-lab.jpg", alt: "Ph.D. scholars working through NSSO data on laptops at Punjabi University, Patiala" },
  },
  {
    year: "2022",
    dates: "25 Jun – 31 Jul 2022",
    place: "Vishwakarma University, Pune",
    title: "A summer school and a faculty development programme",
    body: "A three-week summer school on ‘Statistical and Econometric Analysis Using STATA’ (25 June – 15 July), followed by a seven-day Faculty Development Programme on ‘NSSO Unit Level Data Extraction Using STATA’ (25 – 31 July). Students and faculty worked from theory to live .do files.",
    recognition: ["Letter of Appreciation as Resource Person, Summer School", "Letter of Appreciation as Resource Person, FDP"],
    photo: { src: "/journey/vishwakarma-summer-school.jpg", alt: "Students in a discussion during the summer school at Vishwakarma University" },
    inset: { src: "/journey/vishwakarma-fdp-stata.jpg", alt: "Resource person explaining STATA code projected on screen" },
  },
  {
    year: "2023",
    dates: "Feb – Apr 2023",
    place: "Royal Thimphu College, Bhutan",
    title: "Three months of training in Bhutan",
    body: "Our first international programme: a three-month training programme in statistical and econometric methods for graduate students at Royal Thimphu College.",
    photo: { src: "/journey/royal-thimphu-college.jpg", alt: "Graduate students of Royal Thimphu College in traditional dress, seated on campus steps" },
  },
  {
    year: "2024",
    dates: "2 – 13 Sep 2024",
    place: "Institute for Social and Economic Change (ISEC), Bengaluru",
    title: "Certificate Course in Social Science Research",
    body: "Lectures in the technical session ‘Introduction to NSSO Unit Level Data & Extraction and Merging of NSSO Data using STATA’, part of the Certificate Course in Methods and Applications in Social Science Research.",
    recognition: ["Letter of Appreciation for delivering the lectures"],
    photo: { src: "/journey/isec-bengaluru.jpg", alt: "Participants and faculty of the ISEC certificate course in the seminar hall" },
  },
];

const MORE = [
  {
    when: "12 Apr 2023",
    where: "Jindal Global Business School, O.P. Jindal Global University, Sonipat",
    what: "Guest lecture on “Statistics in Business”",
    recognition: "Letter of Appreciation",
  },
  {
    when: "2023",
    where: "Gokhale Institute of Politics and Economics, Pune",
    what: "Sessions on NSSO unit level data utilisation for Ph.D. students",
  },
  {
    when: "23 – 28 Sep 2024",
    where: "YEN-REFINED, Yenepoya (deemed to be university), with Mangalore University",
    what: "Five-day national workshop on ‘Econometric Analysis in Leading Academic Journals: Hands-on Practice’",
    recognition: "Letter of Appreciation as Resource Person",
  },
  {
    when: "Recently",
    where: "NIT Calicut",
    what: "Three Faculty Development Programmes",
  },
];

export default function JourneyMilestones() {
  return (
    <section className="border-y border-zinc-200 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="eyebrow">Workshops &amp; Field Engagements</div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Our journey, in classrooms across the region
          </h2>
          <p className="mt-4 leading-relaxed text-zinc-600">
            Alongside our online programmes, which bring together participants from around the world, we have been
            invited to teach on university campuses across India. A few of those moments.
          </p>
        </div>

        <ol className="mt-14 space-y-16 md:mt-20 md:space-y-24">
          {MILESTONES.map((m, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={m.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
                <figure className={`relative ${flip ? "md:order-2" : ""} ${m.inset ? "sm:mb-10" : ""}`}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-100 shadow-lg ring-1 ring-black/5">
                    <Image
                      src={m.photo.src}
                      alt={m.photo.alt}
                      fill
                      sizes="(min-width: 1152px) 540px, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  {m.inset && (
                    <div
                      className={`absolute -bottom-10 hidden aspect-[4/3] w-2/5 overflow-hidden rounded-xl border-4 border-white bg-zinc-100 shadow-xl sm:block ${
                        flip ? "-left-4 md:-left-6" : "-right-4 md:-right-6"
                      }`}
                    >
                      <Image src={m.inset.src} alt={m.inset.alt} fill sizes="240px" className="object-cover" />
                    </div>
                  )}
                  <span
                    className={`absolute top-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-brand shadow ${
                      flip ? "right-4" : "left-4"
                    }`}
                  >
                    {m.year}
                  </span>
                </figure>

                <div className={flip ? "md:order-1" : ""}>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4" aria-hidden />
                      {m.dates}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" aria-hidden />
                      {m.place}
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl font-semibold tracking-tight text-ink sm:text-2xl">{m.title}</h3>
                  <p className="mt-3 leading-relaxed text-zinc-700">{m.body}</p>
                  {m.recognition && (
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {m.recognition.map((r) => (
                        <li
                          key={r}
                          className="inline-flex items-center gap-1.5 rounded-full bg-leaf-50 px-3 py-1 text-xs font-medium text-[#2f6b37]"
                        >
                          <Award className="h-3.5 w-3.5" aria-hidden />
                          {r}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-20 md:mt-28">
          <h3 className="text-center text-lg font-semibold text-ink">More lectures and workshops</h3>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {MORE.map((e) => (
              <li key={e.where} className="card p-5">
                <div className="text-xs font-semibold tracking-wide text-brand uppercase">{e.when}</div>
                <p className="mt-1.5 font-medium text-ink">{e.what}</p>
                <p className="mt-1 text-sm text-zinc-600">{e.where}</p>
                {e.recognition && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#2f6b37]">
                    <Award className="h-3.5 w-3.5" aria-hidden />
                    {e.recognition}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
