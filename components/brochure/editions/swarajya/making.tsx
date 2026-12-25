import { SpreadImage, type PageProps } from "../../pages/parts";
import { Page } from "./page";

const strands = { src: "/renders/process-strands.webp", alt: "Molten strands of colour running side by side, from amber to violet", tone: "#241713" };
const picture = "mt-auto h-[43%] shrink-0 max-[960px]:h-[36svh]";

const steps = [
  { title: "Weigh", body: "Pigment, carrier and any additive go in by weight, exactly as the recipe says." },
  { title: "Melt and shear", body: "Twin screws melt the resin and work the clumps apart." },
  { title: "Draw", body: "The melt leaves the die as strands, like the ones below." },
  { title: "Cool and cut", body: "Cooled strands are chopped into even pellets, so your feeder doses evenly." },
  { title: "Compare", body: "A moulded piece is held against the standard you approved." },
];

export function MakingLead({ folio }: PageProps) {
  return (
    <Page folio={folio} className="[&>.bk-folio]:text-[#fffaf0]">
      <div className="px-12 pt-12 pb-10">
        <h2 className="text-6xl leading-[0.9] tracking-[-0.05em]">From hopper to pellet.</h2>
        <p className="mt-7 max-w-[42ch] text-lg leading-snug text-soft">Making masterbatch is mostly one task, done with patience: taking pigment apart and wrapping every particle in resin before it can find its way back.</p>
      </div>
      <SpreadImage {...strands} side="left" className={picture} />
    </Page>
  );
}

export function MakingSteps({ folio }: PageProps) {
  return (
    <Page folio={folio} mono className="[&>.bk-folio]:text-[#fffaf0] [&>svg]:text-[#fffaf0] [&>svg]:[--background:#241713]">
      <ol className="flex flex-1 flex-col px-12 pt-12 pb-6">
        {steps.map((s) => (
          <li key={s.title} className="grid flex-1 grid-cols-[2fr_3fr] items-baseline gap-6 border-t border-line py-2.5 first:border-t-0">
            <h3 className="font-display-italic text-2xl leading-none">{s.title}</h3><p className="text-sm leading-normal text-soft">{s.body}</p>
          </li>
        ))}
      </ol>
      <SpreadImage {...strands} side="right" className={picture} />
    </Page>
  );
}
