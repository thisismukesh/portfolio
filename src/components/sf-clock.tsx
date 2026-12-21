"use client";

import { useSyncExternalStore } from "react";

const format = () =>
  new Date().toLocaleTimeString("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });

function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    onChange();
    timer = setTimeout(tick, 1000 - (Date.now() % 1000)); // land on each whole second
  };
  timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  return () => clearTimeout(timer);
}

// The page is cached, so the server has no useful time to show: it reserves
// the space and the browser fills it in.
export function SfClock() {
  const time = useSyncExternalStore(subscribe, format, () => "");
  return (
    <span className="chip">
      <span className="chip-time" style={time ? undefined : { visibility: "hidden" }}>
        {time || "12:00:00 PM"}
      </span>
      <span className="chip-place"> in San Francisco</span>
    </span>
  );
}
