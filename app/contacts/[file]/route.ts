import { companies } from "@/content/companies";
import { site } from "@/content/site";
import { vcard } from "@/lib/vcard";

export const dynamicParams = false;
export const generateStaticParams = () => companies.map((c) => ({ file: `${c.slug}.vcf` }));

/** /contacts/<slug>.vcf. Shown inline, so a phone offers to add the contact at once; computers save the file. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const company = companies.find((c) => file === `${c.slug}.vcf`);
  if (!company) return new Response("Not found", { status: 404 });
  return new Response(vcard(company, site.url), { headers: { "Content-Type": "text/vcard; charset=utf-8", "Content-Disposition": `inline; filename="${file}"` } });
}
