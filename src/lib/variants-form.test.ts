import { describe, expect, it } from "vitest";
import { parseVariantsJson, serializeVariants } from "./variants-form";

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
});
