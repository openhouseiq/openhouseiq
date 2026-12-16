// Display and checkout currency. Off until NEXT_PUBLIC_REGIONAL_PRICING=1,
// which must only be set after the Stripe prices have matching NZD/USD amounts.
export const REGIONAL_PRICING = process.env.NEXT_PUBLIC_REGIONAL_PRICING === "1";

export type Region = "AU" | "NZ" | "US" | "AE";

export const PRICING = {
  AU: { label: "Australia (A$)", currency: "aud", monthly: "$39", yearly: "$390", agency: "$37.05" },
  NZ: { label: "New Zealand (NZ$)", currency: "nzd", monthly: "NZ$47", yearly: "NZ$470", agency: "A$37.05" },
  US: { label: "United States (US$)", currency: "usd", monthly: "US$27", yearly: "US$270", agency: "A$37.05" },
  AE: { label: "United Arab Emirates (AED)", currency: "aed", monthly: "AED 99", yearly: "AED 990", agency: "A$37.05" },
} as const;

const US_ZONES =
  /^(America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Juneau|Boise|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu)$/;

export function regionFromTimeZone(timeZone: string): Region {
  if (timeZone === "Pacific/Auckland" || timeZone === "Pacific/Chatham") return "NZ";
  if (timeZone === "Asia/Dubai") return "AE";
  return US_ZONES.test(timeZone) ? "US" : "AU";
}

/** Extra Stripe Checkout fields for a non-AUD buyer. */
export function checkoutCurrency(requested: unknown): { currency?: "nzd" | "usd" | "aed" } {
  if (!REGIONAL_PRICING) return {};
  return requested === "nzd" || requested === "usd" || requested === "aed" ? { currency: requested } : {};
}
