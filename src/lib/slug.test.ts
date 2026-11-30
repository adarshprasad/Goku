import { describe, expect, it } from "vitest";
import { normalizeSiteUrl } from "./slug";

describe("normalizeSiteUrl", () => {
  it("keeps a valid origin", () => {
    expect(normalizeSiteUrl("https://tavaruseere.com/")).toBe("https://tavaruseere.com");
  });

  it("adds https and rejects junk", () => {
    expect(normalizeSiteUrl("tavaruseere.com")).toBe("https://tavaruseere.com");
    expect(normalizeSiteUrl("https://")).toBe("https://tavaruseere.com");
    expect(normalizeSiteUrl("")).toBe("https://tavaruseere.com");
  });
});
