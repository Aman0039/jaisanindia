import { brochureCopy } from "@/content/brochure";
import { ProcessHalf, RunLine } from "../live/process-half";
import { Sheet } from "./parts";

const top = "flex h-[21%] shrink-0 items-start px-12 pt-12 max-[960px]:h-auto max-[960px]:pb-4";

export function ProcessLeft() {
  return (
    <Sheet folio={18} className="bg-paper-deep">
      <div className={top}><h2 className="text-5xl tracking-[-0.04em]">{brochureCopy.process.title}</h2></div>
      <ProcessHalf offset={0} />
    </Sheet>
  );
}

export function ProcessRight() {
  return (
    <Sheet folio={19} className="bg-paper-deep">
      <div className={`${top} justify-between gap-8`}><p className="bk-live-only max-w-[26ch] text-lg leading-snug">{brochureCopy.process.body}</p><RunLine /></div>
      <ProcessHalf offset={3} />
    </Sheet>
  );
}
