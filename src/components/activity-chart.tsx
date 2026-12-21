"use client";

import { useEffect, useState } from "react";
import type { Activity } from "@/lib/github-activity";

const REFRESH_MS = 60_000;

/** Starts from what the page was built with, then keeps itself current. */
export function ActivityChart({ initial }: { initial: Activity }) {
  const [activity, setActivity] = useState(initial);

  useEffect(() => {
    const controller = new AbortController();
    let checkedAt = 0;

    const refresh = async () => {
      if (document.hidden || Date.now() - checkedAt < REFRESH_MS / 2) return;
      checkedAt = Date.now();
      try {
        const res = await fetch("/api/github-activity", { signal: controller.signal });
        if (res.ok) setActivity(await res.json());
      } catch {
        // Offline or leaving the page: keep showing the last good chart.
      }
    };

    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return (
    <>
      <div className="activity" aria-hidden="true">
        {activity.days.map((d) => (
          <i key={d.date} data-level={d.level} />
        ))}
      </div>
      <p className="note">
        <b>{activity.total}</b> contributions in the last year
      </p>
    </>
  );
}
