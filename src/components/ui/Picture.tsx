// A JPG with smaller WebP (and optionally AVIF) copies beside it, picked by the browser by screen
// size. The copies follow one naming rule: /images/x/photo.jpg -> /images/x/photo-640.webp (and
// photo-640.avif), one per width in `widths`, made with sharp at those widths from the original.
// The original JPG stays as the fallback `src`, so old browsers and the AI page mirrors
// (scripts/gen-ai-files.mjs reads <img src>) see the same file as before.
import type { ImgHTMLAttributes } from "react";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes"> & {
  src: string;
  widths: number[];
  sizes: string;
  avif?: boolean;
};

export function Picture({ src, widths, sizes, avif = false, alt = "", ...img }: Props) {
  const base = src.replace(/\.(jpe?g|png)$/i, "");
  const set = (ext: string) => widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(", ");
  return (
    <picture>
      {avif && <source type="image/avif" srcSet={set("avif")} sizes={sizes} />}
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img src={src} alt={alt} {...img} />
    </picture>
  );
}
