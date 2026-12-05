import { describe, expect, it } from "vitest";
import { parseVariantsJson, serializeVariants, variantIdForPhotoField } from "./variants-form";

describe("variantsJson", () => {
  it("round-trips more than 10 colours as a single field", () => {
    const rows = Array.from({ length: 12 }, (_, i) => ({
      id: i < 10 ? `id-${i}` : "",
      color: `Colour ${i + 1}`,
      hex: "#2e0a07",
      sku: "",
      stock: i + 1,
    }));
    const fd = new FormData();
    fd.set("variantsJson", serializeVariants(rows));
    const parsed = parseVariantsJson(fd);
    expect(parsed).toHaveLength(12);
    expect(parsed[10].color).toBe("Colour 11");
    expect(parsed[11].stock).toBe(12);
    expect([...fd.keys()]).toEqual(["variantsJson"]);
  });

  it("attaches the 11th colour photo to that colour, not the shared gallery", () => {
    const ids = Array.from({ length: 11 }, (_, i) => `colour-${i + 1}`);
    expect(variantIdForPhotoField("photos", ids)).toEqual({ variantId: null });
    expect(variantIdForPhotoField("variantPhotos_10", ids)).toEqual({ variantId: "colour-11" });
    expect(variantIdForPhotoField("variantPhotos_11", ids).error).toMatch(/No colour at position 12/);
  });
});
