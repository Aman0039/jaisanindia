"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Answers passed in the address, such as ?product= or ?company=. Once read they are taken out of the address:
 * a reload then keeps the visitor's own answers, while every new click on such a link counts.
 * `visit` goes up with each click. Use it as the key of the form.
 */
export function useLink<K extends string>(names: readonly K[]): { values: Record<K, string>; visit: number } {
  const params = useSearchParams();
  const now = names.map((name) => params.get(name) ?? "").join("|"), given = now.replaceAll("|", "") !== "";
  const read = () => Object.fromEntries(names.map((name) => [name, params.get(name) ?? ""])) as Record<K, string>;
  const [link, setLink] = useState(() => ({ now, values: read(), visit: given ? 1 : 0 }));
  if (now !== link.now) setLink(given ? { now, values: read(), visit: link.visit + 1 } : { ...link, now });

  const list = names.join("|");
  useEffect(() => {
    if (!given) return;
    const url = new URL(window.location.href);
    for (const name of list.split("|")) url.searchParams.delete(name);
    window.history.replaceState(window.history.state, "", url);
  }, [given, list]);
  return link;
}
