import { describe, expect, it } from "vitest";
import { countryFromHeaders, formatPrice, localizeText, regionForCountry, regionForCurrency } from "./regions";
import { agencyPricePerAgent, agencyTotalPrice } from "./types";

describe("region detection", () => {
  it("maps NZ, US and the UAE, and everyone else to Australia", () => {
    expect(["NZ", "US", "AE", "AU", "SA", "GB", "", null].map(regionForCountry)).toEqual(
      ["NZ", "US", "AE", "AU", "AU", "AU", "AU", "AU"],
    );
  });
  it("reads Netlify's x-nf-geo header, plain or base64, then x-country", () => {
    const geo = JSON.stringify({ country: { code: "NZ" } });
    expect(countryFromHeaders(new Headers({ "x-nf-geo": geo }))).toBe("NZ");
    expect(countryFromHeaders(new Headers({ "x-nf-geo": btoa(geo) }))).toBe("NZ");
    expect(countryFromHeaders(new Headers({ "x-country": "us" }))).toBe("US");
    expect(countryFromHeaders(new Headers({ "x-nf-geo": "rubbish" }))).toBeNull();
  });
  it("maps a Stripe subscription currency back to a region", () => {
    expect(["nzd", "usd", "aed", "aud", undefined].map(regionForCurrency)).toEqual(["NZ", "US", "AE", "AU", "AU"]);
  });
});

describe("prices", () => {
  it("formats the approved amounts", () => {
    expect((["AU", "NZ", "US", "AE"] as const).map((r) => [formatPrice(r, "month"), formatPrice(r, "year")])).toEqual([
      ["$39", "$390"], ["NZ$45", "NZ$450"], ["US$25", "US$250"], ["AED\u00a095", "AED\u00a0950"],
    ]);
  });
  it("applies the agency discounts to each currency", () => {
    expect([1, 3, 11, 16].map((n) => agencyPricePerAgent(n, "month", "NZ"))).toEqual([45, 42.75, 40.5, 38.25]);
    expect([1, 3, 11, 16].map((n) => agencyPricePerAgent(n, "month", "US"))).toEqual([25, 23.75, 22.5, 21.25]);
    expect([1, 3, 11, 16].map((n) => agencyPricePerAgent(n, "year", "AE"))).toEqual([950, 902.5, 855, 807.5]);
    expect(agencyTotalPrice(3, "month", "NZ")).toBe(128.25);
    expect(agencyPricePerAgent(3, "month")).toBe(37.05);
  });
});

describe("localizeText", () => {
  const faq = "It is $39/month or $390 a year (AUD). Then A$39.";
  it("leaves Australian copy untouched", () => expect(localizeText(faq, "AU")).toBe(faq));
  it("swaps prices and currency code", () =>
    expect(localizeText(faq, "NZ")).toBe("It is NZ$45/month or NZ$450 a year (NZD). Then NZ$45."));
  it("does not touch other dollar figures", () =>
    expect(localizeText("$390,000 offer, $3900, $39.50", "US")).toBe("$390,000 offer, $3900, $39.50"));
});
