"use client";

import { useEffect } from "react";

function fadeIn() {
  // Hidden from here rather than in the HTML, so nothing is lost without
  // JavaScript and nothing already on screen blinks.
  const waiting = [...document.querySelectorAll(".sec")].filter(
    (el) => el.getBoundingClientRect().top > window.innerHeight,
  );
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting && boundingClientRect.top > 0) continue;
        target.classList.remove("is-waiting");
        observer.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -60px" },
  );
  for (const el of waiting) {
    el.classList.add("is-waiting");
    observer.observe(el);
  }
  return () => {
    observer.disconnect();
    for (const el of waiting) el.classList.remove("is-waiting");
  };
}

/** Fades each section in as it is reached. Scrolling itself is left to the browser. */
export function ScrollEffects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return fadeIn();
  }, []);
  return null;
}
