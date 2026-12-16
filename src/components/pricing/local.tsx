"use client";

import { useEffect, useState } from "react";
import { formatAmount, formatPrice, localizeText, regionForCountry, type Region } from "@/lib/regions";
import { agencyPricePerAgent } from "@/lib/types";

let lookup: Promise<Region> | null = null;

// Pages stay static and show Australian prices first; the visitor's region is
// looked up once in the browser.
export function useRegion(): Region {
  const [region, setRegion] = useState<Region>("AU");
  useEffect(() => {
    lookup ??= fetch("/api/region")
      .then((res) => res.json())
      .then((body) => regionForCountry(body.region))
      .catch(() => "AU" as const);
    lookup.then(setRegion);
  }, []);
  return region;
}

export function LocalText({ children }: { children: string }) {
  return localizeText(children, useRegion());
}

export function LocalPrice({ interval }: { interval: "month" | "year" }) {
  return formatPrice(useRegion(), interval);
}

/** The per-agent monthly price for the smallest discounted agency. */
export function LocalAgencyFrom() {
  const region = useRegion();
  return formatAmount(region, agencyPricePerAgent(3, "month", region), 2);
}

/** Shows `children` to Australian-dollar visitors and a local line to everyone else. */
export function LocalBillingNote({ children, local }: { children: string; local: string }) {
  const region = useRegion();
  return region === "AU" ? children : localizeText(local, region);
}
