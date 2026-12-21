"use client";

import type { ReactNode } from "react";

/** Scrolls to a section, or to the top without one, leaving the address bar
 * alone. Speed and smoothness come from `scroll-behavior` in globals.css. */
export function ScrollLink({ to, className, children }: { to?: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`#${to ?? ""}`}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // opening a new tab or window
        e.preventDefault();
        if (to) document.getElementById(to)?.scrollIntoView();
        else window.scrollTo({ top: 0 });
      }}
    >
      {children}
    </a>
  );
}
