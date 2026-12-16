import { countryFromHeaders, regionForCountry } from "@/lib/regions";

export async function GET(request: Request) {
  return Response.json(
    { region: regionForCountry(countryFromHeaders(request.headers)) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
