import type { PageProps } from "../../pages/parts";
import { Page } from "./page";

const word = "sw-word absolute top-[8cqw] text-[60cqw]";

/** One word across the opening, parted at the fold. Both halves hang from the same line. */
export function NameOwn({ folio }: PageProps) {
  return (
    <Page folio={folio} className="sw-saffron">
      <p aria-hidden="true" lang="mr" className={`${word} right-0 text-[var(--ed-deep)]`}><span className="sw-bar right-[0.9em] w-[2em]" />स्व</p>
      <div className="mt-[62cqw] flex flex-1 flex-col px-12 pb-16">
        <p className="font-display-italic text-5xl leading-none tracking-[-0.03em]">sva</p>
        <p className="mt-3 text-lg">one’s own</p>
        <p className="mt-auto max-w-[40ch] pt-6">The first half of our name is a small word for a large idea: what belongs to you, and what you therefore answer for.</p>
      </div>
    </Page>
  );
}

export function NameRule({ folio }: PageProps) {
  return (
    <Page folio={folio}>
      <p aria-hidden="true" lang="mr" className={`${word} left-0 text-[#d95b00]`}>राज्य</p>
      <div className="relative mt-[62cqw] flex flex-1 flex-col px-12 pb-16">
        <p className="font-display-italic text-5xl leading-none tracking-[-0.03em]">rājya</p>
        <p className="mt-3 text-lg">rule</p>
        <div className="mt-auto space-y-3 pt-6">
          <h2 className="text-4xl">Swarajya: to rule yourself.</h2>
          <p className="max-w-[46ch] text-soft">Colour needs exactly that. Someone has to decide how much pigment, how fine, and in which carrier. We press those decisions into a pellet.</p>
        </div>
      </div>
    </Page>
  );
}
