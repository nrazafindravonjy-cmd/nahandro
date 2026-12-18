import type { Recipe } from "@/lib/types";

// Total time includes resting, marinating and rising steps, which can exceed prep + cook.
export const totalMinutes = (r: Recipe) =>
  Math.max(r.prepMinutes + r.cookMinutes, r.prepMinutes + r.steps.reduce((a, s) => a + (s.timerMinutes ?? 0), 0));

export const formatMinutes = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}` : ""}`);
