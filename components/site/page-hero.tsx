import Link from "next/link";
import { JsonLd } from "./json-ld";
import { breadcrumbLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

type Crumb = { name: string; path: string };

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const trail = [{ name: "Home", path: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm text-faint", className)}>
      <JsonLd data={breadcrumbLd(trail)} />
      <ol className="flex flex-wrap items-center gap-x-2">
        {trail.map((item, i) => (
          <li key={item.path} className="flex items-center gap-x-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i === trail.length - 1 ? <span aria-current="page" className="text-foreground">{item.name}</span> : <Link href={item.path} className="py-1 hover:text-foreground">{item.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Standard inner-page opening: breadcrumb, large heading, short intro, optional actions. */
export function PageHero({ title, intro, crumbs, children, className }: { title: React.ReactNode; intro?: React.ReactNode; crumbs: Crumb[]; children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("shell pt-[calc(var(--header-h)+2rem)] pb-14 md:pb-20", className)}>
      <Breadcrumbs items={crumbs} className="mb-10 md:mb-16" />
      <div className="grid items-end gap-8 lg:grid-cols-12">
        <h1 className="display-lg lg:col-span-8">{title}</h1>
        {(intro || children) && (
          <div className="lg:col-span-4 lg:pb-2">
            {intro && <p className="lede max-w-[34ch]">{intro}</p>}
            {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
          </div>
        )}
      </div>
    </header>
  );
}
