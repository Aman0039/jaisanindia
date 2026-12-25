import Link from "next/link";
import type { Industry } from "@/content/industries";
import { cn } from "@/lib/utils";
import { ParallaxImage } from "../parallax-image";
import { bleedEnd, bleedStart, toneVars } from "../tone";

type Setting = "full" | "left" | "right";
const settings: Setting[] = ["full", "right", "left", "full", "left", "right"];

function PosterText({ industry, big }: { industry: Industry; big: boolean }) {
  return (
    <>
      <h2 className={big ? "display-lg max-w-[13ch]" : "display-md max-w-[13ch]"}>{industry.headline}</h2>
      <div className={cn(big ? "lg:max-w-[24rem] lg:pb-2" : "mt-10")}>
        <p className="max-w-[38ch] text-lg leading-normal">{industry.summary}</p>
        <p className="mt-5 text-lg font-medium"><span className="link-draw">{industry.name}</span></p>
      </div>
    </>
  );
}

/** One full-width poster per industry: the picture and a solid field of its own colour. */
export function IndustryPosters({ industries }: { industries: Industry[] }) {
  return (
    <ul>
      {industries.map((industry, i) => {
        const setting = settings[i % settings.length];
        const full = setting === "full";
        return (
          <li key={industry.slug}>
            <Link href={`/industries/${industry.slug}`} style={toneVars(industry.tone)} className={cn("on-pigment group block focus-visible:-outline-offset-8", !full && "lg:grid lg:min-h-[min(92svh,56rem)] lg:grid-cols-12")}>
              <ParallaxImage
                src={industry.image} alt={industry.imageAlt} tone={industry.tone} eager={i === 0}
                sizes={full ? "100vw" : "(min-width: 1024px) 67vw, 100vw"}
                className={cn("aspect-[4/3] rounded-none", full ? "lg:aspect-auto lg:h-[74svh]" : "lg:col-span-7 lg:aspect-auto", setting === "left" && "lg:order-2")}
              />
              <div className={cn("py-10 lg:py-14", full ? "shell flex flex-col justify-between gap-8 lg:flex-row lg:items-end lg:gap-16" : "flex flex-col justify-between px-[var(--gutter)] lg:col-span-5", setting === "left" && [bleedStart, "lg:pr-12"], setting === "right" && [bleedEnd, "lg:pl-12"])}>
                <PosterText industry={industry} big={full} />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
