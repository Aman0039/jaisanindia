"use client";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { shades } from "@/content/shades";
import { normaliseHex } from "@/lib/color";
import { focusAfter } from "@/lib/focus";
import { FilterGroups } from "./filter-groups";
import { Segmented } from "./segmented";
import { ShadeField } from "./shade-field";
import { useStudio } from "./studio-context";
import { countFilters, type SortKey } from "./studio-utils";

const sorts: { value: SortKey; label: string }[] = [{ value: "library", label: "Library" }, { value: "hue", label: "Hue" }, { value: "lightness", label: "Lightness" }];
const plural = (n: number) => `${n} ${n === 1 ? "shade" : "shades"}`;

export function ShadeLibrary() {
  const { filters, setFilters, resetFilters, sort, setSort, results, target, ownTarget, setTarget } = useStudio();
  const active = countFilters(filters);
  const dirty = active > 0 || filters.query !== "";
  const clearAll = () => { resetFilters(); focusAfter(() => document.getElementById("library-heading")); };
  const typedHex = normaliseHex(filters.query);
  const options = ownTarget ? [...sorts, { value: "match" as const, label: "Closest" }] : sorts;

  return (
    <section id="library" aria-labelledby="library-heading" className="scroll-mt-4">
      <h2 id="library-heading" tabIndex={-1} className="sr-only">Shade library</h2>
      <div className="shell pb-4 lg:pb-8">
        <div className="flex flex-wrap items-center gap-3 lg:gap-6">
          <div className="relative min-w-0 flex-1 basis-40 lg:max-w-md">
            <label htmlFor="shade-search" className="sr-only">Search by name, code or hex</label>
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-[1.125rem] -translate-y-1/2 text-faint" />
            <input id="shade-search" type="search" value={filters.query} onChange={(e) => setFilters({ query: e.target.value })} placeholder="Name, code, hex" autoComplete="off" spellCheck={false} className="h-12 w-full rounded-full border border-input bg-transparent pr-3 pl-11 not-placeholder-shown:pr-12 text-base placeholder:text-faint [&::-webkit-search-cancel-button]:hidden" />
            {filters.query && <button type="button" onClick={() => { setFilters({ query: "" }); focusAfter(() => document.getElementById("shade-search")); }} aria-label="Clear search" className="absolute top-0.5 right-0.5 grid size-11 place-items-center rounded-full"><X className="size-4" /></button>}
          </div>

          <Sheet>
            <SheetTrigger asChild><Button variant="outline" className="h-12 lg:hidden"><SlidersHorizontal aria-hidden="true" />Filters{active > 0 && <span className="data">({active})</span>}</Button></SheetTrigger>
            <SheetContent side="bottom" className="max-h-[88dvh] gap-0 rounded-t-2xl">
              <div className="px-5 pt-5 pb-3">
                <SheetTitle><span className="display-sm">Filter the library</span></SheetTitle>
                <SheetDescription className="sr-only">Changes apply as you make them.</SheetDescription>
              </div>
              <div className="overflow-y-auto px-5 pb-6"><FilterGroups /></div>
              <div className="flex gap-2 border-t p-4">
                <Button variant="outline" size="lg" onClick={resetFilters} aria-disabled={!dirty}>Clear</Button>
                <SheetClose asChild><Button size="lg" className="flex-1" onClick={() => document.getElementById("shade-search")?.scrollIntoView()}>Show {plural(results.length)}</Button></SheetClose>
              </div>
            </SheetContent>
          </Sheet>

          <Segmented legend="Sort by" showLegend options={options} value={sort} onChange={setSort} className="max-sm:w-full lg:ml-auto max-sm:[&>legend]:sr-only lg:order-2" />

          <div className="flex min-h-9 items-center gap-4 max-lg:order-last max-lg:w-full lg:order-1">
          <p role="status" className="data text-[0.9375rem]">{dirty ? `${results.length} of ${shades.length} shades` : `${shades.length} shades`}{sort === "match" && `, closest to ${target} first`}</p>
          {dirty && <button type="button" onClick={clearAll} className="py-2 text-[0.9375rem] underline underline-offset-4 hover:no-underline">Clear all</button>}
          </div>
        </div>
        <FilterGroups className="mt-6 hidden lg:flex" />
      </div>

      <ShadeField />

      {results.length === 0 && (
        <div className="shell pt-6 pb-24">
          <p className="display-md max-w-[22ch]">No shade in the library fits that.</p>
          <p className="lede mt-4 max-w-[46ch]">{typedHex ? `We do not stock ${typedHex} exactly, but we can show you the shades nearest to it.` : "Remove a filter, or send us the colour and we will match it from scratch."}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {typedHex && <Button onClick={() => { setTarget(typedHex); resetFilters(); setSort("match"); focusAfter(() => document.getElementById("library-heading")); }}>Show the nearest to {typedHex}</Button>}
            <Button variant="outline" onClick={clearAll}>Clear all</Button>
          </div>
        </div>
      )}
    </section>
  );
}
