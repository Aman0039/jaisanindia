import { Doors } from "./doors";

/** The three group companies, directly under the hero. */
export function Companies() {
  return (
    <section id="companies" aria-labelledby="companies-title" className="scroll-mt-0">
      <div className="shell grid items-end gap-x-8 gap-y-6 pt-[clamp(4.5rem,9vw,8.5rem)] pb-12 md:pb-16 lg:grid-cols-12">
        <h2 id="companies-title" className="display-lg lg:col-span-7">Three companies, side by side.</h2>
        <p className="lede max-w-[40ch] lg:col-span-4 lg:col-start-9 lg:pb-2">All three make masterbatch and pigment at one address in Bhiwandi. Talk to the one you know. If you are new here, start with Jaisan India, which leads the group.</p>
      </div>
      <Doors />
    </section>
  );
}
