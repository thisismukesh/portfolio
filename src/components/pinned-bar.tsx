"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A slim header that takes over once the one it follows has scrolled away. */
export function PinnedBar({ children }: { children: ReactNode }) {
  const marker = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!marker.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={marker} />
      <div className="bar" data-shown={shown || undefined} inert={!shown}>
        <div className="column">{children}</div>
      </div>
    </>
  );
}
