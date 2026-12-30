import { describe, expect, it } from "vitest";
import { readSupabaseEnv } from "./env";

const ok = {
  NEXT_PUBLIC_SUPABASE_URL: "https://exemple.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_0123456789abcdef",
};

describe("readSupabaseEnv", () => {
  it("accepta una configuració vàlida", () => {
    expect(readSupabaseEnv(ok)).toEqual(ok);
  });
  it("rebutja valors absents", () => {
    expect(() => readSupabaseEnv({})).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });
  it("rebutja URL sense https", () => {
    expect(() =>
      readSupabaseEnv({ ...ok, NEXT_PUBLIC_SUPABASE_URL: "http://exemple.supabase.co" }),
    ).toThrow();
  });
  it("rebutja una clau secreta", () => {
    expect(() =>
      readSupabaseEnv({
        ...ok,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_0123456789abcdef",
      }),
    ).toThrow(/invàlida/);
  });
});
