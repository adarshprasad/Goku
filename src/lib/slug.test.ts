import { describe, expect, it } from "vitest";
import { filesFromForm, MAX_PHOTOS_PER_FIELD, normalizeSiteUrl } from "./slug";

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

describe("filesFromForm", () => {
  it("keeps only non-empty files and caps each field", () => {
    const fd = new FormData();
    fd.append("photos", new File(["a"], "one.jpg", { type: "image/jpeg" }));
    fd.append("photos", new File([], "empty.jpg", { type: "image/jpeg" }));
    for (let i = 0; i < MAX_PHOTOS_PER_FIELD + 2; i++) {
      fd.append("photos", new File(["x"], `more-${i}.jpg`, { type: "image/jpeg" }));
    }
    expect(filesFromForm(fd, "photos")).toHaveLength(MAX_PHOTOS_PER_FIELD);
    expect(filesFromForm(fd, "variantPhotos_0")).toHaveLength(0);
  });
});
