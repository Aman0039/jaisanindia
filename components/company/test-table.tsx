import { getProduct } from "@/content/products";
import { isLive } from "@/content/site";

const spec = (slug: string, label: string) => getProduct(slug)?.specs.find((s) => s.label === label)?.value ?? "";

const tests = [
  { name: "Colour", asks: "Does the batch match the plaque you approved?", figure: spec("colour-masterbatch", "Colour tolerance"), range: "Colour masterbatch" },
  { name: "Dispersion", asks: "Is the pigment fully broken down, with no clumps left?", figure: spec("black-masterbatch", "Dispersion"), range: "Black masterbatch" },
  { name: "Light fastness", asks: "How long does the colour hold in sunlight?", figure: spec("colour-masterbatch", "Light fastness"), range: "Colour masterbatch" },
  { name: "Weather fastness", asks: "Does it survive rain, heat and sun together?", figure: spec("inorganic-pigments", "Weather fastness"), range: "Inorganic pigments" },
  { name: "Heat stability", asks: "Will it change shade in your barrel?", figure: spec("colour-masterbatch", "Heat stability"), range: "Colour masterbatch" },
  { name: "Pigment content", asks: "How much of the pellet is pigment, and how much is carrier?", figure: spec("white-masterbatch", "TiO₂ content"), range: "White masterbatch, TiO₂" },
];

export function TestTable() {
  return (
    <table className="block w-full text-left md:table">
      <caption className="sr-only">Properties, what each one tells you, and a typical value</caption>
      <thead className="max-md:sr-only">
        <tr className="text-sm text-faint"><th scope="col" className="pb-4 font-normal">Property</th><th scope="col" className="pb-4 font-normal">What it tells you</th><th scope="col" className="pb-4 text-right font-normal">{isLive ? "Typical value" : "Sample value"}</th></tr>
      </thead>
      <tbody className="max-md:block">
        {tests.map((t) => (
          <tr key={t.name} className="border-t border-line max-md:block max-md:py-6 md:[&>*]:py-6">
            <th scope="row" className="display-sm pr-6 text-left align-baseline max-md:block">{t.name}</th>
            <td className="pr-6 align-baseline text-soft max-md:mt-1 max-md:block md:text-lg">{t.asks}</td>
            <td className="data align-baseline max-md:mt-3 max-md:block md:text-right md:text-lg">{t.figure}<span className="block text-sm text-faint">{t.range}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
