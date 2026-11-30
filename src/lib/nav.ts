import type { SiteBrand } from "./brand";

export type HeaderTab = { label: string; href: string };

export function headerTabs(brand: SiteBrand): HeaderTab[] {
  const rows: [string, string][] = [
    [brand.navShop, brand.navShopHref],
    [brand.navWedding, brand.navWeddingHref],
    [brand.navHandloom, brand.navHandloomHref],
    [brand.navJournal, brand.navJournalHref],
    [brand.navAbout, brand.navAboutHref],
    [brand.navExtra1, brand.navExtra1Href],
    [brand.navExtra2, brand.navExtra2Href],
    [brand.navExtra3, brand.navExtra3Href],
  ];
  return rows
    .map(([label, href]) => ({ label: label.trim(), href: href.trim() }))
    .filter((t) => t.label && t.href);
}
