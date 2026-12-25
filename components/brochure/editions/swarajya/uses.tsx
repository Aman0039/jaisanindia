import Link from "next/link";
import { RenderImage } from "@/components/site/render-image";
import { industries } from "@/content/industries";
import type { PageProps } from "../../pages/parts";
import { Page } from "./page";

const [packaging] = industries;

export function UsesPicture({ folio }: PageProps) {
  return (
    <Page folio={folio} className="bg-[linear-gradient(90deg,#bc3115,#bb3015_50%,#ad2b12_78%,#a52810)] [&>.bk-folio]:text-white">
      <RenderImage src={packaging.image} alt={packaging.imageAlt} tone="#bc3015" sizes="(min-width: 960px) 60vw, 120vw" className="absolute inset-x-0 bottom-0 h-[76%] rounded-none bg-transparent [mask-image:linear-gradient(transparent,#000_5%)] max-[960px]:h-[68%]" imgClassName="object-[58%_50%]" />
      <h2 className="absolute top-12 left-12 text-6xl leading-[0.9] tracking-[-0.05em] text-white">Then it goes<br />to work.</h2>
    </Page>
  );
}

export function UsesList({ folio }: PageProps) {
  return (
    <Page folio={folio}>
      <ul className="flex flex-1 flex-col pt-6 pb-22">
        {industries.map((item) => (
          <li key={item.slug} className="flex-1 px-12 [&:last-child>a]:border-b-0">
            <Link href={`/industries/${item.slug}`} className="group flex h-full items-center gap-8 border-b border-line py-2 max-[960px]:py-3">
              <span className="flex-1">
                <h3 className="font-display text-2xl leading-tight tracking-[-0.02em] transition-transform duration-500 ease-soft group-hover:translate-x-2">{item.name}</h3>
                <span className="font-display-italic mt-1 block text-base leading-snug text-soft">{item.parts.slice(0, 4).join(", ").toLowerCase()}</span>
              </span>
              <RenderImage src={item.image} alt="" tone={item.tone} sizes="(min-width: 960px) 14vw, 30vw" className="aspect-[4/3] h-auto w-[21%] shrink-0 rounded-md max-[960px]:w-[28%]" imgClassName="transition-transform duration-1000 ease-soft group-hover:scale-105" />
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
