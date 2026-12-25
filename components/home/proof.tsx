import Link from "next/link";
import { Tolerance } from "./tolerance";

export function Proof() {
  return (
    <section aria-labelledby="proof-title" className="bg-paper-deep pt-[clamp(5rem,11vw,10rem)] pb-[clamp(4rem,8vw,7rem)]">
      <div className="shell mb-10 grid items-end gap-x-8 gap-y-6 md:mb-16 lg:grid-cols-12">
        <h2 id="proof-title" className="display-lg max-w-[12ch] lg:col-span-7">You should not see the join.</h2>
        <div className="lg:col-span-4 lg:col-start-9 lg:pb-2">
          <p className="lede">ΔE is the measured distance between two colours. Drag the slider to see what a loose tolerance does to a repeat order.</p>
          <Link href="/quality" className="link-draw mt-4 inline-block font-medium">See how a colour is agreed</Link>
        </div>
      </div>
      <Tolerance />
    </section>
  );
}
