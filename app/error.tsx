"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;
  return (
    <section className="shell flex min-h-[80svh] flex-col justify-center pt-[calc(var(--header-h)+2rem)] pb-20">
      <h1 className="display-lg max-w-[14ch]">This page did not load properly.</h1>
      <p className="lede mt-8 max-w-[46ch]">The fault is on our side. Try again, and if it keeps happening write to <a href={`mailto:${site.contact.infoEmail}`} className="underline underline-offset-4">{site.contact.infoEmail}</a>.</p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Button size="lg" onClick={() => retry()}>Try again</Button>
        <Button asChild size="lg" variant="outline"><Link href="/">Go to the home page</Link></Button>
      </div>
      {digest && <p className="data mt-8 text-sm text-faint">Reference {digest}</p>}
    </section>
  );
}
