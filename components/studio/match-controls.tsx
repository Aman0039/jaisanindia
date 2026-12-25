"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ImageUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { normaliseHex } from "@/lib/color";
import { focusAfter } from "@/lib/focus";
import { cn } from "@/lib/utils";
import { PhotoSampler } from "./photo-sampler";
import { useStudio } from "./studio-context";

export function MatchControls() {
  const { target, setTarget } = useStudio();
  const id = useId();
  const file = useRef<HTMLInputElement>(null);
  const pick = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [photo, setPhoto] = useState<ImageBitmap | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [dragging, setDragging] = useState(false);
  const invalid = draft !== null && draft.replace("#", "").trim().length >= 6 && !normaliseHex(draft);

  useEffect(() => () => photo?.close(), [photo]);

  const type = (text: string) => {
    setDraft(text);
    // Three-digit values wait for blur or Enter, otherwise typing six digits would flash a wrong colour halfway.
    const hex = text.replace("#", "").trim().length >= 6 ? normaliseHex(text) : null;
    if (hex) setTarget(hex);
  };
  const commit = () => {
    const hex = draft === null ? null : normaliseHex(draft);
    if (hex) { setTarget(hex); setDraft(null); }
    else if (!draft?.trim()) setDraft(null);
  };
  const load = async (picked?: File | null) => {
    if (!picked) return;
    setPhotoError("");
    try { setPhoto(await createImageBitmap(picked, { imageOrientation: "from-image" })); setDraft(null); }
    catch { setPhotoError("This browser cannot open that file. Try a JPG, PNG or WebP photo."); }
  };

  return (
    <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(e) => { e.preventDefault(); setDragging(false); void load(e.dataTransfer.files[0]); }}>
      <div className="flex items-end gap-3">
        <div className="shrink-0">
          <label htmlFor={`${id}-pick`} className="block text-sm text-faint">Pick</label>
          <input id={`${id}-pick`} type="color" value={target.toLowerCase()} onChange={(e) => { setTarget(e.target.value.toUpperCase()); setDraft(null); }} className="mt-2 block h-14 w-20 cursor-pointer appearance-none overflow-hidden rounded-full border border-input bg-transparent p-1 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0" />
        </div>
        <div className="min-w-0 flex-1">
          <label htmlFor={`${id}-hex`} className="block text-sm text-faint">Hex value</label>
          <input id={`${id}-hex`} value={draft ?? target} onChange={(e) => type(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") commit(); }} onFocus={(e) => e.target.select()} aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined} autoComplete="off" spellCheck={false} maxLength={9} className="data mt-2 h-14 w-full rounded-full border border-input bg-transparent px-6 text-xl uppercase aria-invalid:border-destructive" />
        </div>
      </div>
      {invalid && <p id={`${id}-error`} className="mt-3 text-sm text-destructive">Use six digits from 0 to 9 and A to F, for example #1F5FA8.</p>}

      <div className={cn("mt-6 rounded-lg transition-colors", dragging && "bg-foreground/10")}>
        {photo && <div className="mb-4"><PhotoSampler image={photo} onPick={setTarget} /></div>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Button ref={pick} type="button" variant="outline" size="lg" onClick={() => file.current?.click()}><ImageUp aria-hidden="true" />{photo ? "Use another photo" : "Pick from a photo"}</Button>
          {photo && <Button type="button" variant="ghost" onClick={() => { setPhoto(null); focusAfter(() => pick.current); }}>Remove photo</Button>}
          <input ref={file} type="file" accept="image/*" tabIndex={-1} aria-label="Choose a photo" className="sr-only" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        {photoError && <p role="alert" className="mt-3 text-sm text-destructive">{photoError}</p>}
        <p className="mt-4 max-w-[44ch] text-sm text-faint">{photo ? "Drag across the photo to move the sampling point." : "You can also drop a photo here."} The photo is read in your browser and never leaves your device.</p>
      </div>
    </div>
  );
}
