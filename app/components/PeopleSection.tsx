import Image from "next/image";

interface Person {
  name: string;
  photo: string;
  bio: string;
}

/** Photos live in /public/people (284×334 portraits). */
const PEOPLE: Person[] = [
  {
    name: "Dr. Mohamad Aslam",
    photo: "/people/mohamad-aslam.avif",
    bio: "He has more than a decade of teaching experience in theoretical and applied statistics and econometrics and plans to continue helping research scholars and students gain practical skills with theoretical knowledge.",
  },
  {
    name: "Alejandra Parra Ochoa",
    photo: "/people/alejandra-parra-ochoa.avif",
    bio: "Her research work has focused on the use of generalized linear models, impact evaluation and data science on public data to understand consumer behavior and the impact of public policies.",
  },
  {
    name: "Gaibul Preet",
    photo: "/people/gaibul-preet.avif",
    bio: "She has assisted hundreds of participants in navigating complex datasets and continues to support training programs, making applied data analysis more approachable for learners from diverse academic backgrounds.",
  },
  {
    name: "Maria Solovieva",
    photo: "/people/maria-solovieva.avif",
    bio: "Maria Solovieva is a Canadian economist at TD Economics, where she specializes in analyzing the U.S. and Canadian macroeconomies, with a particular focus on consumer spending and financial sector trends.",
  },
  {
    name: "Malia Kedjar",
    photo: "/people/malia-kedjar.avif",
    bio: "Malia is an Associate Professor at IUT Valenciennes-Cambrai-Maubeuge and her fields of research are: Economics of innovation, Environmental economics, Economics of enterprise, Energy economics, Regional and urban economics.",
  },
  {
    name: "Preeti Manchanda",
    photo: "/people/preeti-manchanda.avif",
    bio: "Preeti is an educational researcher and data analyst with 5+ years of experience across non-profits, academia, and startups. She specializes in survey design, psychometrics, and data visualization, and has contributed to AI-based talent assessments.",
  },
];

export default function PeopleSection() {
  return (
    <section aria-labelledby="people-heading" className="border-t border-zinc-200 bg-white/60">
      <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
        <div className="text-center">
          <div className="eyebrow">Our people</div>
          <h2 id="people-heading" className="mt-2 text-2xl font-semibold tracking-tight text-brand sm:text-3xl">
            People Associated With Stats2econo
          </h2>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {PEOPLE.map((person) => (
            <li key={person.name} className="card flex flex-col p-6 shadow-xs sm:p-7">
              <div className="relative aspect-[284/334] w-full overflow-hidden rounded-md bg-zinc-100">
                <Image
                  src={person.photo}
                  alt={`Portrait of ${person.name}`}
                  fill
                  sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw"
                  className="object-cover object-top"
                />
              </div>
              <h3 className="mt-5 border-b border-zinc-200 pb-3 text-base font-semibold text-ink">{person.name}</h3>
              <p className="mt-3 leading-relaxed text-zinc-600">{person.bio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
