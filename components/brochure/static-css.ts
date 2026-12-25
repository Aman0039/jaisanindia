/**
 * Plain spreads without 3D: used by the print route, and through <noscript> on wide screens.
 * Kept as a string so both can inline it after the main stylesheet.
 */
export const staticSpreadCss = `
.bk{height:auto;min-height:0;overflow:visible;display:block}
.bk-stage{display:block;perspective:none}
.bk-book{display:grid;grid-template-columns:1fr 1fr;row-gap:3rem;width:100%;height:auto;max-width:1240px;margin-inline:auto;padding:2rem;transform:none}
.bk-page,.bk-page[data-side],.bk-page[data-cover]{position:relative;min-height:0;top:auto;left:auto;width:auto;height:auto;aspect-ratio:6/7;display:block;visibility:visible;border-radius:0}
.bk-page[data-near="false"]{display:block}
.bk-page[data-cover="front"]{grid-column:2}
.bk-page:nth-child(1)::after{content:none}
.bk-board,.bk-shadow,.bk-block,.bk-zone,.bk-cast,.bk-solid,.bk-live-only,.bk-bar{display:none!important}
.bk-print-only{display:revert}.bk-detail{display:block;opacity:1}.bk-machine{color:var(--pigment)!important}
`;

/** Without JavaScript the reader still swipes, so only wide screens need the grid. */
export const noScriptCss = `@media (min-width:960px) and (min-height:560px){${staticSpreadCss}}.bk-bar{display:none!important}`;

/** A4 landscape openings, one per sheet. */
export const printCss = `
@page { size: 297mm 210mm; margin: 0 }
body > :not(main) { display: none !important }
html { print-color-adjust: exact; -webkit-print-color-adjust: exact }
.bk { display: block; height: auto; min-height: 0; padding: 0; overflow: visible }
.bk-print { display: grid; grid-template-columns: 1fr 1fr; width: 297mm; height: 210mm; overflow: hidden; break-after: page; break-inside: avoid }
.bk-print:last-child { break-after: auto }
.bk-print-word { position: absolute; inset: 21mm -10mm auto; text-align: center; white-space: nowrap; font-size: 101mm; line-height: 1.2 }
/* Built without a public address: buttons that would lead nowhere are left out. */
[data-offline] a[data-slot="button"] { display: none }
[data-offline] .link-draw:not([href]) { background: none }
[data-offline] .bk-page .link-draw:not([href]) { padding: 0 }
html, body, main { height: auto; overflow: visible }
.bk .bk-page { position: relative; left: auto; top: auto; display: block; width: auto; height: 210mm; min-height: 0; visibility: visible }
.bk .bk-page::after { content: none }
.bk-live-only { display: none !important }
.bk-print-only { display: revert }
.bk-detail { display: block; opacity: 1 }
.bk-machine { color: var(--pigment) !important }
#process .bk-page { --text-sm: 2.3cqw }
#process ol { padding-bottom: 14mm; padding-top: 0 }
#process ol > li { flex: 1 1 0; padding-block: 0 }
/* A sheet is taller than a page of the on-screen book, so the lists get more air. */
.bk-grades { margin-top: calc(var(--spacing) * 10) }
.bk-grades td, .bk-grades th[scope="row"] { padding-block: 0.95cqw }
.bk-grades th[scope="rowgroup"] { padding-top: 2.6cqw }
#order ol > li { padding-block: 1.8cqw }
#contents li a { padding-block: 1.2cqw }
@media screen { .bk { padding: 2rem } .bk-print { margin: 0 auto 2rem } }
`;
