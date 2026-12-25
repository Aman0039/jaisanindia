import { brochureCopy } from "@/content/brochure";
import { masterbatches, pigments, type Product } from "@/content/products";
import { Sheet, type PageProps } from "./parts";

/** Every grade on one opening: masterbatch on the left, pigments on the right. */
export function MasterbatchGrades({ folio }: PageProps) {
  return <Sheet folio={folio}><GradeList title={brochureCopy.grades.masterbatch} products={masterbatches} /></Sheet>;
}

export function PigmentGrades({ folio }: PageProps) {
  return <Sheet folio={folio}><GradeList title={brochureCopy.grades.pigments} products={pigments} note={brochureCopy.grades.note} /></Sheet>;
}

function GradeList({ title, products, note }: { title: string; products: Product[]; note?: string }) {
  return (
    <div className="bk-pad flex flex-1 flex-col">
      <h2 className="text-4xl">{title}</h2>
      <table className="bk-grades mt-3 w-full table-fixed text-left text-sm leading-[1.3]">
        <caption className="sr-only">{title} with use and dosage</caption>
        <colgroup><col className="w-[15.5%] max-[960px]:w-[22%]" /><col /><col className="w-[16%] max-[960px]:w-[24%]" /></colgroup>
        <thead className="sr-only"><tr><th scope="col">Grade</th><th scope="col">Made for</th><th scope="col">Dosage</th></tr></thead>
        {products.map((product) => (
          <tbody key={product.slug}>
            <tr>
              <th scope="rowgroup" colSpan={3} className="pt-2.5 pb-1 text-base font-medium">
                <span className="flex items-center gap-2.5"><span aria-hidden="true" className="size-4 shrink-0 rounded-full ring-1 ring-ink/20" style={{ backgroundColor: product.tone }} />{product.name}</span>
              </th>
            </tr>
            {product.grades.map((g) => (
              <tr key={g.code} className="border-t border-line align-baseline">
                <th scope="row" className="data py-[0.7cqw] pr-3 max-[960px]:py-2 font-medium whitespace-nowrap">{g.code}</th>
                <td className="py-[0.7cqw] pr-3 max-[960px]:py-2">{g.name}. <span className="text-soft">{g.use}</span></td>
                <td className="data py-[0.7cqw] text-right max-[960px]:py-2">{g.dosage}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      {note && <p className="mt-auto pt-4 pr-12 text-xs text-faint">{note}</p>}
    </div>
  );
}
