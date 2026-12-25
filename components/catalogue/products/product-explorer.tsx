"use client";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { focusAfter } from "@/lib/focus";
import { toSlug } from "../text";
import type { CatalogueItem } from "./catalogue-items";
import { FilterSentence } from "./filter-sentence";
import { MasterbatchGrid } from "./masterbatch-grid";
import { PigmentColumns } from "./pigment-columns";

export type Filter = { polymer: string; process: string };
const NONE: Filter = { polymer: "", process: "" };

const matches = (item: CatalogueItem, { polymer, process }: Filter) =>
  (!polymer || item.polymers.includes(polymer)) && (!process || item.processes.includes(process));

/** Kept apart so only this empty leaf waits for the URL; the products themselves are in the server HTML. */
function ReadQuery({ onRead }: { onRead: (query: string) => void }) {
  const query = useSearchParams().toString();
  useEffect(() => onRead(query), [query, onRead]);
  return null;
}

export function ProductExplorer({ items }: { items: CatalogueItem[] }) {
  const section = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<Filter>(NONE);
  const polymers = useMemo(() => [...new Set(items.flatMap((i) => i.polymers))].sort(), [items]);
  const processes = useMemo(() => [...new Set(items.flatMap((i) => i.processes))].sort(), [items]);

  const readQuery = useCallback((query: string) => {
    const params = new URLSearchParams(query);
    const find = (options: string[], key: string) => options.find((o) => toSlug(o) === toSlug(params.get(key) ?? "")) ?? "";
    setFilter({ polymer: find(polymers, "polymer"), process: find(processes, "process") });
  }, [polymers, processes]);

  const apply = (next: Filter) => {
    setFilter(next);
    const params = new URLSearchParams(window.location.search);
    for (const key of ["polymer", "process"] as const) {
      if (next[key]) params.set(key, toSlug(next[key])); else params.delete(key);
    }
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  const active = Boolean(filter.polymer || filter.process);
  const visible = items.filter((item) => matches(item, filter));
  const masterbatches = visible.filter((i) => i.kind === "masterbatch");
  const pigments = visible.filter((i) => i.kind === "pigment");
  const count = `${visible.length} of ${items.length} products${active ? " match" : ""}`;

  return (
    <>
      <Suspense fallback={null}><ReadQuery onRead={readQuery} /></Suspense>

      <section ref={section} aria-label="Filter products" className="shell pb-14 md:pb-20">
        <FilterSentence
          filter={filter}
          polymers={polymers.map((value) => ({ value, disabled: !items.some((i) => matches(i, { ...filter, polymer: value })) }))}
          processes={processes.map((value) => ({ value, disabled: !items.some((i) => matches(i, { ...filter, process: value })) }))}
          onChange={apply}
        />
        <div className="mt-5 flex min-h-11 flex-wrap items-center gap-x-5 gap-y-2">
          <p role="status" className="data text-soft">{count}</p>
          {active && <Button variant="outline" size="sm" onClick={() => { apply(NONE); focusAfter(() => section.current?.querySelector("select")); }}>Show all products</Button>}
        </div>
      </section>

      {visible.length === 0 && (
        <section className="shell pb-28">
          <h2 className="display-md max-w-[20ch]">Nothing on the list for that pair yet.</h2>
          <p className="lede mt-5 max-w-[46ch]">Try one of the two on its own, or send us your resin and process and we will tell you what can be made.</p>
        </section>
      )}
      {masterbatches.length > 0 && <MasterbatchGrid items={masterbatches} />}
      {pigments.length > 0 && <PigmentColumns items={pigments} />}
    </>
  );
}
