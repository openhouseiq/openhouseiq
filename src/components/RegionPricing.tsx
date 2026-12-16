"use client";

import { useSyncExternalStore } from "react";
import { PRICING, REGIONAL_PRICING, regionFromTimeZone, type Region } from "@/lib/pricing";

const KEY = "ohh-region";
const listeners = new Set<() => void>();
let chosen: Region | null = null;

function read(): Region {
  if (!REGIONAL_PRICING) return "AU";
  if (chosen) return chosen;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && saved in PRICING) return saved as Region;
  } catch {}
  return regionFromTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useRegion(): Region {
  return useSyncExternalStore(subscribe, read, () => "AU");
}

export function Price({ plan }: { plan: "monthly" | "yearly" | "agency" }) {
  return <>{PRICING[useRegion()][plan]}</>;
}

export function RegionSelector() {
  const region = useRegion();
  if (!REGIONAL_PRICING) return null;
  return (
    <label className="mt-5 inline-flex items-center gap-2 text-sm text-ink-soft">
      Prices for
      <select
        className="rounded-md border border-line bg-paper-card px-3 py-1.5 text-ink"
        value={region}
        onChange={(event) => {
          chosen = event.target.value as Region;
          try {
            localStorage.setItem(KEY, chosen);
          } catch {}
          listeners.forEach((listener) => listener());
        }}
      >
        {Object.entries(PRICING).map(([value, { label }]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
