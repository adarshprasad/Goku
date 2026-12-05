import { describe, expect, it } from "vitest";
import { buildWhatsAppOrderText, buildWhatsAppProductText, whatsappDigits } from "./whatsapp-order";
import { waLink } from "./utils";

describe("whatsapp order text", () => {
  it("strips phone formatting", () => {
    expect(whatsappDigits("+91 80 4567 2100")).toBe("918045672100");
    expect(whatsappDigits("9686726381")).toBe("919686726381");
    expect(whatsappDigits("+91 96867 26381")).toBe("919686726381");
    expect(whatsappDigits("919686726381")).toBe("919686726381");
  });

  it("builds a wa.me URL that keeps the prefilled text", () => {
    const url = waLink("hello there", "+91 96867 26381");
    expect(url.startsWith("https://wa.me/919686726381?text=")).toBe(true);
    expect(url).toContain(encodeURIComponent("hello there"));
    expect(url).not.toMatch(/\+/);
    expect(url).not.toMatch(/\+91/);
  });

  it("puts bag lines and total in the order message", () => {
    const t = buildWhatsAppOrderText({
      brandName: "Tavaru",
      number: "TAV-20261205-AB12",
      fullName: "Ananya Rao",
      phone: "9900112233",
      address: "12 Lavelle Road",
      pincode: "560001",
      city: "Bengaluru",
      state: "KA",
      totalPaise: 18_500_00,
      items: [{ name: "Kanjivaram temple border", quantity: 1, sku: "HDK-KAN-002", color: "Ruby" }],
      siteUrl: "https://tavaruseere.com",
    });
    expect(t).toMatch(/TAV-20261205-AB12/);
    expect(t).toMatch(/Kanjivaram temple border/);
    expect(t).toMatch(/HDK-KAN-002/);
    expect(t).toMatch(/18,500/);
    expect(t).toMatch(/Ananya Rao/);
  });

  it("includes product name and pay on WhatsApp", () => {
    const t = buildWhatsAppProductText({
      brandName: "Tavaru",
      name: "Kanjivaram",
      pricePaise: 12_000_00,
      url: "https://tavaruseere.com/product/x",
      color: "Ruby",
    });
    expect(t).toMatch(/Kanjivaram/);
    expect(t).toMatch(/Colour: Ruby/);
    expect(t).toMatch(/WhatsApp/);
  });
});
