"use client";

import { useEffect, useRef, useState } from "react";

const PX_PER_SECOND = 28;

/** One line of text. If it doesn't fit, it glides past in a loop. */
export function Marquee({ text, className }: { text: string; className: string }) {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const [seconds, setSeconds] = useState(0); // 0 while the text fits

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (!box.current || !line.current) return;
      const width = line.current.offsetWidth;
      setSeconds(width > box.current.clientWidth ? width / PX_PER_SECOND : 0);
    });
    if (box.current) observer.observe(box.current);
    if (line.current) observer.observe(line.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className={`marquee ${className}`} data-moving={seconds > 0 || undefined} title={text}>
      <div style={{ animationDuration: `${seconds + 4}s` }}>
        <span ref={line}>{text}</span>
        {seconds > 0 && <span aria-hidden="true">{text}</span>}
      </div>
    </div>
  );
}
