// Local list prices. These must match the currency options on the Stripe
// prices: Checkout picks the currency from the visitor's location, so the
// site does the same. Everywhere not listed pays in Australian dollars.
export type Region = "AU" | "NZ" | "US" | "AE";

export const REGIONS: Record<Region, { currency: string; symbol: string; month: number; year: number }> = {
  AU: { currency: "AUD", symbol: "$", month: 39, year: 390 },
  NZ: { currency: "NZD", symbol: "NZ$", month: 45, year: 450 },
  US: { currency: "USD", symbol: "US$", month: 25, year: 250 },
  AE: { currency: "AED", symbol: "AED\u00a0", month: 95, year: 950 },
};

export function regionForCountry(country: unknown): Region {
  return country === "NZ" || country === "US" || country === "AE" ? country : "AU";
}

export function regionForCurrency(currency: unknown): Region {
  const match = (Object.keys(REGIONS) as Region[]).find(
    (r) => REGIONS[r].currency.toLowerCase() === currency,
  );
  return match ?? "AU";
}

/** The visitor's country, from the headers Netlify adds to each request. */
export function countryFromHeaders(headers: Headers): string | null {
  const geo = headers.get("x-nf-geo");
  if (geo) {
    try {
      const json = geo.trim().startsWith("{") ? geo : atob(geo);
      const code = JSON.parse(json)?.country?.code;
      if (typeof code === "string") return code.toUpperCase();
    } catch {
      // Unreadable header: fall through to x-country.
    }
  }
  return headers.get("x-country")?.toUpperCase() ?? null;
}

export function formatAmount(region: Region, amount: number, decimals = 0): string {
  return `${REGIONS[region].symbol}${amount.toFixed(decimals)}`;
}

export function formatPrice(region: Region, interval: "month" | "year"): string {
  return formatAmount(region, REGIONS[region][interval]);
}

/** Rewrites the Australian list prices inside a sentence of page copy. */
export function localizeText(text: string, region: Region): string {
  if (region === "AU") return text;
  return text
    .replace(/A?\$390(?![\d]|[,.]\d)/g, formatPrice(region, "year"))
    .replace(/A?\$39(?![\d]|[,.]\d)/g, formatPrice(region, "month"))
    .replace(/\(AUD\)/g, `(${REGIONS[region].currency})`);
}
