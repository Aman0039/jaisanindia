import type { PageProps } from "../../pages/parts";
import { ClosePairs } from "./live/close-pairs";
import { OddOneOut } from "./live/odd-one-out";
import { Plate } from "./plate";

export function DifferenceGame({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-6xl leading-[0.9]">One dot is off. Which?</h2>
        <OddOneOut />
      </div>
    </Plate>
  );
}

export function DifferenceScale({ folio }: PageProps) {
  return (
    <Plate folio={folio}>
      <div className="bk-pad flex flex-1 flex-col">
        <h2 className="text-5xl">ΔE puts a number on nearly.</h2>
        <p className="mt-5 max-w-[48ch] text-soft">Delta E is the distance between two colours once lightness, red to green and yellow to blue are all counted. You and we agree the limit before the first batch.</p>
        <ClosePairs />
      </div>
    </Plate>
  );
}
