"use client";
import { forwardRef } from "react";

/** The real interactive card in a 9:16 frame. */
const CardFrame = forwardRef<HTMLIFrameElement, { src: string; title: string; className?: string; onLoad?: () => void }>(
  function CardFrame({ src, title, className = "", onLoad }, ref) {
    return (
      <div className={`relative aspect-[9/16] w-full overflow-hidden rounded-3xl bg-[#0b0716] ring-4 ring-white shadow-[0_14px_0_rgba(0,0,0,.12)] ${className}`}>
        <iframe ref={ref} src={src} title={title} onLoad={onLoad} allow="autoplay; clipboard-write; web-share"
          className="absolute inset-0 size-full border-0" />
      </div>
    );
  },
);
export default CardFrame;
