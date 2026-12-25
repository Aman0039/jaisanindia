import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { companies, getCompany, type CompanyId } from "@/content/companies";
import { INK, inkOn, luminance } from "@/lib/color";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const [serif, sans, ...marks] = await Promise.all([
  readFile(join(process.cwd(), "lib/og/fonts/Newsreader-Regular.ttf")),
  readFile(join(process.cwd(), "lib/og/fonts/HankenGrotesk-Medium.ttf")),
  ...companies.map((c) => readFile(join(process.cwd(), "public/logos", `${c.id}.png`), "base64")),
]);
const markOf = (id: CompanyId) => `data:image/png;base64,${marks[companies.findIndex((c) => c.id === id)]}`;

/** Satori reads PNG and JPEG only, so a render is converted while the card is built. It sits at the right and fades into the field. */
async function photo(name: string, tone: string) {
  const { default: sharp } = await import("sharp");
  const width = 740, height = 555, fade = "<stop offset='0' stop-opacity='0'/><stop offset='.14'/><stop offset='.9'/><stop offset='1' stop-opacity='0'/>";
  const mask = (id: "x" | "y") => Buffer.from(`<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'><defs><linearGradient id='x'>${fade}</linearGradient><linearGradient id='y' x2='0' y2='1'>${fade}</linearGradient></defs><rect width='100%' height='100%' fill='url(#${id})'/></svg>`);
  const cut = await sharp(join(process.cwd(), "public/renders", `${name}.webp`)).resize(width, height).ensureAlpha().composite([{ input: mask("x"), blend: "dest-in" }, { input: mask("y"), blend: "dest-in" }]).png().toBuffer();
  const jpeg = await sharp({ create: { ...ogSize, channels: 3, background: tone } }).composite([{ input: cut, left: 460, top: -52 }]).jpeg({ quality: 88 }).toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

/** The marks have their own colours: on ink and on pale fields they stand alone, on any other tone they sit on a white disc. */
function Mark({ id, tone, size }: { id: CompanyId; tone: string; size: number }) {
  const light = luminance(tone), alone = light < 0.02 || light > 0.7;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: size, height: size, borderRadius: size, backgroundColor: alone ? "transparent" : "#FFFFFF" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={markOf(id)} alt="" width={size * (alone ? 1 : 0.76)} height={size * (alone ? 1 : 0.76)} />
    </div>
  );
}

function Logo({ id, tone, size }: { id: CompanyId; tone: string; size: number }) {
  const { short, tail } = getCompany(id);
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <Mark id={id} tone={tone} size={size} />
      <div style={{ display: "flex", flexDirection: "column", marginLeft: size * 0.18 }}>
        <span style={{ fontFamily: "Newsreader", fontSize: size * 0.52, lineHeight: 0.95, letterSpacing: "-0.03em" }}>{short}</span>
        <span style={{ fontFamily: "Hanken", fontSize: size * 0.225, lineHeight: 1.1, marginTop: size * 0.07 }}>{tail}</span>
      </div>
    </div>
  );
}

type Card = {
  title: string;
  /** Small text at the foot. Group cards show the three logos there instead. */
  line?: string;
  /** Whose logo the card carries. Without a `tone` the field takes that company's colour. */
  company?: CompanyId;
  tone?: string;
  /** Shows all three logos instead of one. */
  group?: boolean;
  /** A file in public/renders to show at the right. Give the picture's own background as `tone`. */
  picture?: string;
};

/** One social card for every page: a field of the subject's colour, a large title and the logo of the company that speaks. */
export async function ogCard({ title, line, company = "jaisan", tone = getCompany(company).colour, group, picture }: Card) {
  const ink = luminance(tone) < 0.02 ? "#F5F3EE" : inkOn(tone) === "#000000" ? INK : inkOn(tone);
  const titleSize = picture ? 104 : title.length > 40 ? 92 : title.length > 22 ? 112 : 136;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: tone, color: ink }}>
        {picture && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={await photo(picture, tone)} alt="" width={ogSize.width} height={ogSize.height} style={{ position: "absolute", left: 0, top: 0 }} />
        )}
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 64px 56px" }}>
          <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: titleSize, lineHeight: 0.98, letterSpacing: "-0.04em", maxWidth: picture ? 540 : 1040, textWrap: "balance" }}>{title}</div>
          {group ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>{companies.map((c) => <Logo key={c.id} id={c.id} tone={tone} size={84} />)}</div>
          ) : (
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
              <div style={{ display: "flex", fontFamily: "Hanken", fontSize: 30, lineHeight: 1.35, maxWidth: 560, textWrap: "balance" }}>{line}</div>
              <Logo id={company} tone={tone} size={112} />
            </div>
          )}
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Newsreader", data: serif, weight: 400, style: "normal" }, { name: "Hanken", data: sans, weight: 500, style: "normal" }] },
  );
}
