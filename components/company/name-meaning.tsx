import { Reveal } from "@/components/site/reveal";

const parts = [
  { word: "स्व", sound: "sva", meaning: "one’s own" },
  { word: "राज्य", sound: "rājya", meaning: "rule" },
];

/** The name, taken apart. */
export function NameMeaning() {
  return (
    <section aria-labelledby="name-title" className="on-pigment section overflow-hidden">
      <div className="shell">
        <Reveal stagger className="flex items-start gap-x-[3vw]">
          {parts.map((part) => (
            <div key={part.sound}>
              <p lang="mr" className="font-deva text-[clamp(5.5rem,30vw,29.5rem)] -mb-[0.12em] leading-[1.15] whitespace-nowrap">{part.word}</p>
              <p className="mt-2 border-t border-line pt-4 text-lg md:text-2xl"><i lang="sa-Latn" className="font-display">{part.sound}</i><br />{part.meaning}</p>
            </div>
          ))}
        </Reveal>
        <div className="mt-16 grid gap-8 md:mt-24 lg:grid-cols-12">
          <h2 id="name-title" className="display-md lg:col-span-6">Together the words say self-rule.</h2>
          <p className="text-lg lg:col-span-5 lg:col-start-8 lg:text-xl">Swarajya is an old idea in Maharashtra: govern your own affairs, and answer for them. For a manufacturer that means keeping the recipe, the machine and the test under one roof.</p>
        </div>
      </div>
    </section>
  );
}
