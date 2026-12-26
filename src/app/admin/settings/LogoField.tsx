"use client";

import { useRef, useState } from "react";

/** Turns any picture into a PNG of at most 600 pixels, so it is small and works on screens and in PDF files. */
async function toPng(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth || 600, h = img.naturalHeight || 600;
    for (let side = 600; ; side = Math.round(side * 0.75)) {
      const k = Math.min(1, side / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w * k));
      canvas.height = Math.max(1, Math.round(h * k));
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
      if (!blob) throw new Error("no picture");
      if (blob.size < 900_000 || side < 120) return new File([blob], "logo.png", { type: "image/png" });
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function LogoField({ current }: { current: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [shown, setShown] = useState(current);
  const [removed, setRemoved] = useState(false);
  const [problem, setProblem] = useState(false);

  async function pick(file: File | undefined) {
    if (!file || !input.current) return;
    try {
      const png = await toPng(file);
      const list = new DataTransfer();
      list.items.add(png);
      input.current.files = list.files;
      setShown(URL.createObjectURL(png));
      setRemoved(false);
      setProblem(false);
    } catch {
      input.current.value = "";
      setProblem(true);
    }
  }

  return (
    <div>
      <p className="mb-1.5 font-semibold text-slate-800">Logo</p>
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid h-24 w-36 place-items-center rounded-xl border border-slate-300 bg-white p-2">
          {shown && !removed ? <img src={shown} alt="Your logo" className="max-h-full max-w-full object-contain" /> : <span className="text-slate-500">No logo</span>}
        </span>
        <span className="flex flex-wrap gap-2">
          <label className="btn-row min-h-11 cursor-pointer px-4 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-brand-600">
            {shown && !removed ? "Change" : "Choose a picture"}
            <input ref={input} name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          </label>
          {shown && !removed && <button type="button" className="btn-row min-h-11 px-4" onClick={() => { setRemoved(true); if (input.current) input.current.value = ""; }}>Remove</button>}
        </span>
      </div>
      <input type="hidden" name="removeLogo" value={removed ? "yes" : "no"} />
      {problem && <p role="alert" className="mt-2 text-rose-700">This picture could not be opened. Please choose a PNG or JPG file.</p>}
    </div>
  );
}
