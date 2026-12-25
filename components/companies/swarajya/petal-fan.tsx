import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { getProduct } from "@/content/products";

const pigment = { slug: "organic-pigments", label: "Pigments", href: "#swarajya-pigments" };
const petals = [
  { slug: "white-masterbatch", label: "White" },
  { slug: "additive-masterbatch", label: "Additive" },
  { slug: "colour-masterbatch", label: "Colour" },
  { slug: "black-masterbatch", label: "Black" },
  pigment,
].map((p) => ({ ...p, product: getProduct(p.slug)!, href: "href" in p ? p.href : `/products/${p.slug}` }));

/** The five petals of the mark, cut out of the material itself. Four are masterbatch and the fifth is pigment. On a phone the fan opens to the right, as it does in the mark. */
export function PetalFan() {
  return (
    <div className="sj-fan">
      <svg aria-hidden="true" width="0" height="0" className="absolute"><clipPath id="sj-petal" clipPathUnits="objectBoundingBox"><path d="M.5 1C.32 .78 0 .52 0 .19A.5 .19 0 0 1 1 .19C1 .52 .68 .78 .5 1Z" /></clipPath></svg>
      <ul>
        {petals.map(({ slug, label, href, product }, i) => (
          <li key={slug} style={{ "--a": `${(i - 2) * 32}deg` } as React.CSSProperties}>
            <Link href={href} className="sj-leaf">
              <span className="sj-cut"><RenderImage src={product.image} alt="" tone={product.tone} sizes="(min-width: 1024px) 40vw, 90vw" className="size-full rounded-none" /></span>
              <span className="sj-label">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
