import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { swatchHex } from "@/lib/colors";
import type { VariantDraft } from "@/lib/variants-form";

async function uniqueVariantSku(raw: string, excludeId?: string) {
  const base = raw.trim().toUpperCase().replace(/\s+/g, "-") || `TAV-${Date.now().toString(36)}`;
  let sku = base;
  for (let n = 2; n < 40; n++) {
    const found = await prisma.productVariant.findUnique({ where: { sku } });
    if (!found || found.id === excludeId) return sku;
    sku = `${base}-${n}`;
  }
  return `${base}-${randomBytes(3).toString("hex")}`;
}

export async function syncColorVariants(productId: string, skuBase: string, rows: VariantDraft[]) {
  const existing = await prisma.productVariant.findMany({ where: { productId } });
  const keep = new Set<string>();
  const orderedIds: string[] = [];
  const count = rows.length;

  for (let i = 0; i < count; i++) {
    const color = (rows[i].color || "").trim() || "Default";
    const hex = swatchHex(color, rows[i].hex);
    const stock = Math.max(0, Math.floor(Number(rows[i].stock || 0)));
    const id = rows[i].id || "";
    const skuHint = (rows[i].sku || "").trim() || `${skuBase}-${slugify(color).slice(0, 10) || i + 1}`;
    if (id && existing.some((e) => e.id === id)) {
      await prisma.productVariant.update({
        where: { id },
        data: {
          name: color,
          color,
          hex,
          stock,
          sku: await uniqueVariantSku(skuHint, id),
          sortOrder: i,
        },
      });
      keep.add(id);
      orderedIds.push(id);
    } else {
      const created = await prisma.productVariant.create({
        data: {
          productId,
          name: color,
          color,
          hex,
          stock,
          sku: await uniqueVariantSku(skuHint),
          sortOrder: i,
        },
      });
      keep.add(created.id);
      orderedIds.push(created.id);
    }
  }

  for (const v of existing) {
    if (keep.has(v.id)) continue;
    const sold = await prisma.orderItem.count({ where: { variantId: v.id } });
    if (sold) {
      await prisma.productVariant.update({ where: { id: v.id }, data: { stock: 0 } });
    } else {
      await prisma.cartItem.deleteMany({ where: { variantId: v.id } });
      await prisma.productVariant.delete({ where: { id: v.id } });
    }
  }

  if ((await prisma.productVariant.count({ where: { productId } })) === 0) {
    await prisma.productVariant.create({
      data: {
        productId,
        name: "Default",
        color: "Default",
        hex: "#284232",
        sku: await uniqueVariantSku(`${skuBase}-DEF`),
        stock: 0,
      },
    });
  }

  const [first, sum] = await Promise.all([
    prisma.productVariant.findFirst({ where: { productId }, orderBy: { sortOrder: "asc" } }),
    prisma.productVariant.aggregate({ where: { productId }, _sum: { stock: true } }),
  ]);
  await prisma.product.update({
    where: { id: productId },
    data: {
      color: first?.color || first?.name || "",
      inStock: (sum._sum.stock ?? 0) > 0,
    },
  });

  return orderedIds;
}
