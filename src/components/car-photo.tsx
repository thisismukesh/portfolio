"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import type { Car } from "@/lib/content";

type Props = Required<Pick<Car, "photo" | "full" | "label">> & { children: ReactNode };

/** A car's photo; clicking it opens the original, with the caption beneath. */
export function CarPhoto({ photo, full, label, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The original is large, so it loads once someone looks likely to open it.
  const [wanted, setWanted] = useState(false);
  const want = () => setWanted(true);

  return (
    <>
      <button
        type="button"
        className="garage-photo"
        aria-label={`See the ${label} up close`}
        onPointerEnter={want}
        onFocus={want}
        onClick={() => {
          want();
          dialog.current?.showModal();
        }}
      >
        <Image src={photo} alt="" fill quality={95} sizes="(max-width: 560px) 100vw, 240px" />
      </button>

      <dialog
        ref={dialog}
        className="closeup"
        aria-label={label}
        onClick={(e) => {
          // Anywhere but the caption closes it.
          if (!(e.target as Element).closest(".closeup-caption")) dialog.current?.close();
        }}
      >
        <button type="button" className="closeup-close" aria-label="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div className="closeup-photo" style={{ "--ratio": full.width / full.height } as React.CSSProperties}>
          {/* unoptimized: the file itself, not a recompressed copy */}
          {wanted && <Image {...full} alt={label} unoptimized loading="eager" />}
        </div>
        <div className="closeup-caption">{children}</div>
      </dialog>
    </>
  );
}
