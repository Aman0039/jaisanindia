/** "A", "A and B", "A, B and C". */
export const joinList = (items: string[]) => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

/** Lower-cases the first letter unless the word is an acronym ("HDPE"). */
export const lowerFirst = (text: string) => (/^[A-Z][A-Z]/.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1));

export const toSlug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
