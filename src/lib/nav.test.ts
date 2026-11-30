import { describe, expect, it } from "vitest";
import type { SiteBrand } from "./brand";
import { headerTabs } from "./nav";

const brand = {
  navShop: "Shop",
  navShopHref: "/shop",
  navWedding: "Wedding",
  navWeddingHref: "/collections/wedding",
  navHandloom: "Handloom",
  navHandloomHref: "/collections/handloom",
  navJournal: "Journal",
  navJournalHref: "/journal",
  navAbout: "Atelier",
  navAboutHref: "/about",
  navExtra1: "",
  navExtra1Href: "",
  navExtra2: "",
  navExtra2Href: "",
  navExtra3: "",
  navExtra3Href: "",
} as SiteBrand;

describe("headerTabs", () => {
  it("uses the five default shop tabs", () => {
    expect(headerTabs(brand).map((t) => t.label)).toEqual([
      "Shop",
      "Wedding",
      "Handloom",
      "Journal",
      "Atelier",
    ]);
  });

  it("hides a tab when the name is cleared", () => {
    expect(headerTabs({ ...brand, navWedding: "  " }).map((t) => t.label)).not.toContain("Wedding");
  });

  it("adds extra tabs", () => {
    expect(headerTabs({ ...brand, navExtra1: "Contact", navExtra1Href: "/about" }).at(-1)).toEqual({
      label: "Contact",
      href: "/about",
    });
  });
});
