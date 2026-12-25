import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { inkOn } from "@/lib/color";
import { site } from "@/content/site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const dir = join(process.cwd(), "lib", "og");
const dataUri = async (file: string) => `data:image/png;base64,${(await readFile(join(dir, file))).toString("base64")}`;
const [serif, sans, markInk, markWhite] = await Promise.all([
  readFile(join(dir, "fonts", "Newsreader-Regular.ttf")),
  readFile(join(dir, "fonts", "HankenGrotesk-Medium.ttf")),
  dataUri("mark-ink.png"),
  dataUri("mark-white.png"),
]);

type Card = { title: string; line: string; tone?: string };

/** One social card for every page: a field of the subject's colour, a large title and the brand mark. */
export function ogCard({ title, line, tone = "#FF6B00" }: Card) {
  const ink = inkOn(tone);
  const mark = ink === "#FFFFFF" ? markWhite : markInk;
  const titleSize = title.length > 40 ? 92 : title.length > 22 ? 112 : 136;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 64px 60px", backgroundColor: tone, color: ink }}>
        <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: titleSize, lineHeight: 0.98, letterSpacing: "-0.04em", maxWidth: 1040, textWrap: "balance" }}>{title}</div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Hanken", fontSize: 30, lineHeight: 1.35, maxWidth: 640 }}>
            <span>{line}</span>
            <span style={{ marginTop: 14 }}>{site.name}</span>
          </div>
          {/* The mark has clear space around it in the file, so it is cropped here. */}
          <div style={{ display: "flex", position: "relative", width: 348, height: 82, overflow: "hidden" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mark} alt="" width={450} height={170} style={{ position: "absolute", left: -51, top: -41 }} />
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "Newsreader", data: serif, weight: 400, style: "normal" }, { name: "Hanken", data: sans, weight: 500, style: "normal" }] },
  );
}
