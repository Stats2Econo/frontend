import type { Metadata } from "next";
import JourneyMilestones from "../../components/JourneyMilestones";
import PeopleSection from "../../components/PeopleSection";

export const metadata: Metadata = { title: "Our Journey" };

const CHALLENGES = [
  "With learning econometrics comes the assumption we can simply use it immediately. In reality, the applied part is itself a subject to learn. Developing countries’ colleges evaluate skills differently from how real challenges do; this mystifies the students and inflates the difficulty of dealing with such real challenges.",
  "Many learners have mathematical and statistical lenses on these subjects. But the reality is much more theoretical and applied. Having a better understanding of, and even excelling in math and statistics is a great blessing but not necessary to learn these skills.",
  "Learning statistical and econometric skills needs patience. It also requires consistent efforts to read, observe, analyze and cumulatively link the different components of these subjects. Its modules are interlinked. That means as we enter this subject, we have to make a sequence of learning the methods in such a way that we can understand the application of different models along with a clarity of the methods and their limitations.",
  "Theory and application need to be balanced, and not only a balance of skills from different allied subjects like math and statistics but also consistent efforts to practice the applied part. This goes hand-in-hand with a deep understanding of the theory. A real challenge is that either these subjects are missing in many places, or they just start with theories in isolation from each other. They learn in a segmented fashion rather than as a narrative.",
  "Effective use of software knowledge inherently requires a better understanding of methods. Today, many are running after the software skills of different statistical packages. Such are the demands of working with these subjects. In the past 20 years, almost all the statistical packages developed have inbuilt functions to run statistical and econometric tools. Making precise calculations is much easier. But answers require logical explanations. For that, the theory of the methods is critical, and its synergy with the research question/problem needs to be understood first.",
  "Students need more independence in learning these methods and tools rather than making them dependent on instructors or institutions.",
];

const APPROACH = [
  "For every method taught the theory is first; application with software follows. Scholars can understand the need and limitations at the same time. The content is such that the balance between theory, application and software skills is delicate but deliberate.",
  "Second, we consistently pull out all the stops to reduce costs. Our fee would be less than any of the organisations with such courses. This casts a net as large as possible in this dimension.",
  "To build confidence among students, scholars and faculty members, we run everything serially and transparently and make all the changes as per the feasibility of suggestions. Now, we have long-run confidence that it will eventually help us to have goodwill among the scholarly community. For the past two years, we have conducted many offline workshops for educational institutes at almost no cost so that we can interact with more and more students and scholars to posit our ideas and efforts.",
  "Fourth, we explain the importance of theory during the applied part. With every demonstration, we always explain the answers to push the participants to understand the relevance of first having more knowledge about theoretical aspects before jumping into applications or conclusions.",
  "For better knowledge in beginners about the subject, we are trying to have more and more graphical methods in every explanation as required. Real examples are also provided. This helps to make the concepts more imaginable.",
  "At last, we encourage independence all the way. For that, we get scholars to accept hard work and find ways to solve real problems. This can include learning new or advanced methods. For that, we adopted teaching methods that avoid readymade answers or resources. Rather, we always make sure that they put equivalent efforts from their end to learn every aspect.",
];

const POEM = [
  [
    "Two roads diverged in a yellow wood,",
    "And sorry I could not travel both",
    "And be one traveller, long I stood",
    "And looked down one as far as I could",
    "To where it bent in the undergrowth;",
  ],
  [
    "Then took the other, as just as fair,",
    "And having perhaps the better claim,",
    "Because it was grassy and wanted wear;",
    "Though as for that the passing there",
    "Had worn them really about the same,",
  ],
  [
    "And both that morning equally lay",
    "In leaves no step had trodden black.",
    "Oh, I kept the first for another day!",
    "Yet knowing how way leads on to way,",
    "I doubted if I should ever come back.",
  ],
  [
    "I shall be telling this with a sigh",
    "Somewhere ages and ages hence:",
    "Two roads diverged in a wood, and I—",
    "I took the one less travelled by,",
    "And that has made all the difference.",
  ],
];

function Section({ eyebrow, title, children }: { eyebrow?: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-14 first:mt-0 md:mt-16 md:first:mt-0">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-zinc-700">{children}</div>
    </section>
  );
}

export default function OurJourneyPage() {
  return (
    <div className="flex-1 bg-[#fafafa]">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-3xl px-6 py-14 text-center md:py-20">
          <div className="eyebrow">About Stats2Econo</div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">Our Journey</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-zinc-600">
            From a small group of researchers and economics students in Chandigarh in 2011 to classrooms across India
            and participants from around the world: what we learned about teaching applied statistics and
            econometrics, and how we teach it.
          </p>
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-6 py-12 md:py-16">
        <Section title="Major Challenges in Teaching and Learning Statistical and Econometric Tools">
          <ol className="space-y-4">
            {CHALLENGES.map((text, i) => (
              <li key={i} className="card flex gap-4 p-5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand">
                  {String.fromCharCode(97 + i)}
                </span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Our Approach">
          {APPROACH.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </Section>
      </article>

      <JourneyMilestones />

      <article className="mx-auto max-w-3xl px-6 py-12 md:py-16">
        <Section title="Our Vision">
          <p>
            Every student or scholar who needs such skills in academic or corporate circles can learn such subjects
            easily and affordably. We know that we can&apos;t do it for everyone, but those who are a part of us at least
            have the maximum from our side. We also plan to have one small research center in Himachal Pradesh with
            accommodations for scholars so that we can train as many scholars for as little as possible. To walk along
            this journey with a great sense of accomplishment, we need all the support we can get.
          </p>
          <p>These lines by Robert Frost we found express our journey succinctly —</p>
        </Section>

        <blockquote className="card mt-6 space-y-5 p-6 text-center italic leading-relaxed text-zinc-700 sm:p-8">
          {POEM.map((stanza, i) => (
            <p key={i}>
              {stanza.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          ))}
        </blockquote>
      </article>
      <PeopleSection />
    </div>
  );
}
