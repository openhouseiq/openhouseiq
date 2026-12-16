// The agent's country decides local wording and how rent is quoted. Saved on
// the agent's profile (user_metadata.country) and copied to each listing, so
// visitor pages can use it without looking up the agent.

export type Country = "AU" | "NZ" | "US" | "CA" | "AE";

export const COUNTRIES: { value: Country; label: string }[] = [
  { value: "AU", label: "Australia" },
  { value: "NZ", label: "New Zealand" },
  { value: "US", label: "United States" },
  { value: "CA", label: "Canada" },
  { value: "AE", label: "United Arab Emirates" },
];

export function parseCountry(value: unknown): Country {
  return value === "NZ" || value === "US" || value === "CA" || value === "AE" ? value : "AU";
}

/** North American agents quote rent monthly and say "open house" and "closing". */
function isNorthAmerica(c: Country) {
  return c === "US" || c === "CA";
}

/** Sits in front of a whole-number amount: "$750,000" or "AED 2,000,000". */
export function money(amount: number | string, country: unknown): string {
  const prefix = parseCountry(country) === "AE" ? "AED " : "$";
  return `${prefix}${Number(amount).toLocaleString("en-AU", { maximumFractionDigits: 0 })}`;
}

export function terms(country: unknown) {
  const c = parseCountry(country);
  const na = isNorthAmerica(c);
  const base = {
    openHome: na ? "open house" : "open home",
    OpenHome: na ? "Open house" : "Open home",
    rentPeriod: na ? "month" : "week",
    rentLabel: na ? "Monthly rent" : "Weekly rent",
    settlement: na ? "closing" : "settlement",
    Settlement: na ? "Closing" : "Settlement",
    waiveInspection: na
      ? "Willing to waive the home inspection"
      : c === "NZ"
        ? "Willing to waive the building inspection"
        : "Willing to waive building & pest inspection",
    inspectionCondition: na
      ? "Subject to a home inspection"
      : c === "NZ"
        ? "Subject to a building inspection"
        : "Subject to building & pest inspection",
  };
  // Dubai quotes rent by the year and calls completion the "transfer".
  if (c !== "AE") return base;
  return {
    openHome: "open house",
    OpenHome: "Open house",
    rentPeriod: "year",
    rentLabel: "Yearly rent",
    settlement: "transfer",
    Settlement: "Transfer",
    waiveInspection: "Willing to waive the property inspection",
    inspectionCondition: "Subject to a property inspection",
  };
}

/** Rent as a weekly figure, for ranking applicants against income. */
export function weeklyRent(price: number, country: unknown): number {
  const period = terms(country).rentPeriod;
  return period === "month" ? (price * 12) / 52 : period === "year" ? price / 52 : price;
}
