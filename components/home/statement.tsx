import Link from "next/link";
import { LetDown } from "./let-down";

export function Statement() {
  return (
    <section aria-labelledby="statement-title" className="section">
      <div className="shell">
        <div className="grid items-end gap-x-8 gap-y-8 lg:grid-cols-12">
          <h2 id="statement-title" className="display-lg lg:col-span-7">Two pellets in a hundred colour all the rest.</h2>
          <p className="lede lg:col-span-4 lg:col-start-9 lg:pb-2">Masterbatch is pigment already dispersed in resin. You add a small, measured dose at the hopper, and every bottle, pipe or fibre comes out the same shade.</p>
        </div>
        <div className="mt-14 md:mt-24"><LetDown /></div>
        <div className="mt-14 grid items-end gap-x-8 gap-y-6 md:mt-20 lg:grid-cols-12">
          <p className="display-md max-w-[22ch] lg:col-span-7">At that dose, 25 kg of masterbatch makes <span className="data whitespace-nowrap">1,250 kg</span> of coloured product.</p>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-soft">Your own figure depends on the polymer, the wall thickness and how deep the colour has to be.</p>
            <Link href="/products/colour-masterbatch#calculator" className="link-draw mt-4 inline-block font-medium">Work out what you need</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
