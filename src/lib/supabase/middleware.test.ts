import { NextRequest } from "next/server";
import { beforeAll, describe, expect, it } from "vitest";
import { updateSession } from "./middleware";

describe("signed-out visitors", () => {
  beforeAll(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://x.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "dummy";
  });
  it("can ask which region's prices to show", async () => {
    const res = await updateSession(new NextRequest("https://example.com/api/region"));
    expect(res.headers.get("location")).toBeNull();
  });
});
