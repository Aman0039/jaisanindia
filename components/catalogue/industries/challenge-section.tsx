import { Reveal } from "@/components/site/reveal";
import type { Industry } from "@/content/industries";
import { cn } from "@/lib/utils";

/** Each problem is stated in the customer's words, with our answer set lower and to the side of it. */
export function ChallengeSection({ industry }: { industry: Industry }) {
  return (
    <section aria-labelledby="challenges" className="on-ink section">
      <div className="shell">
        <h2 id="challenges" className="display-sm text-soft">What we hear, and what we do about it</h2>
        <div className="mt-14 space-y-20 md:mt-20 md:space-y-32">
          {industry.challenges.map((challenge, i) => (
            <Reveal key={challenge.problem} className="grid gap-6 lg:grid-cols-12 lg:gap-8">
              <h3 className={cn("display-lg", i % 2 ? "lg:col-span-9 lg:col-start-4" : "lg:col-span-9")}>{challenge.problem}</h3>
              <p className={cn("max-w-[34ch] text-xl leading-normal text-accent-text md:text-2xl md:leading-snug", i % 2 ? "lg:col-span-5 lg:col-start-4" : "lg:col-span-5 lg:col-start-7")}>{challenge.answer}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
