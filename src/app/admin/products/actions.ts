"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/admin";
import { filesFromForm, rupeesToPaise, slugify } from "@/lib/slug";
import { saveUploads } from "@/lib/uploads";
import { swatchHex } from "@/lib/colors";

function prismaMessage(e: unknown) {
  if (e && typeof e === "object" && "code" in e) {
    const code = String((e as { code: string }).code);
    if (code === "P2002") return "That name, SKU, or colour SKU is already used. Change Base SKU or the colour SKU, then save again.";
    if (code === "P2024") return "The database was busy. Wait a few seconds and save again.";
    if (code === "P1001" || code === "P1002") return "Cannot reach Postgres. On the Fedora box start it, then save again.";
  }
  return e instanceof Error ? e.message : "Could not save this drape. Try again with one smaller photo.";
}

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = slugify(base);
  for (let n = 2; n < 40; n++) {
    const found = await prisma.product.findUnique({ where: { slug } });
    if (!found || found.id === excludeId) return slug;
    slug = `${slugify(base)}-${n}`;
  }
  return `${slugify(base)}-${randomBytes(3).toString("hex")}`;
}

async function uniqueSku(raw: string, excludeId?: string) {
  const seed = raw.trim().toUpperCase().replace(/\s+/g, "-") || `TAV-${Date.now().toString(36)}`;
  let sku = seed;
  for (let n = 2; n < 40; n++) {
    const found = await prisma.product.findUnique({ where: { sku } });
    if (!found || found.id === excludeId) return sku;
    sku = `${seed}-${n}`;
  }
  return `${seed}-${randomBytes(3).toString("hex")}`;
}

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

async function attachVariantPhotos(
  productId: string,
  name: string,
  variantIds: { id: string }[],
  formData: FormData,
): Promise<{ queued: number; stored: number }> {
  const maxSort = await prisma.productImage.aggregate({ where: { productId }, _max: { sortOrder: true } });
  let sort = (maxSort._max.sortOrder ?? -1) + 1;
  let queued = 0;
  let stored = 0;
  for (let i = 0; i < variantIds.length; i++) {
    const files = filesFromForm(formData, `variantPhotos_${i}`);
    queued += files.length;
    const urls = await saveUploads(files);
    stored += urls.length;
    for (const url of urls) {
      await prisma.productImage.create({
        data: { productId, variantId: variantIds[i].id, url, alt: name, sortOrder: sort++ },
      });
    }
  }
  const existing = await prisma.productImage.findMany({ where: { productId } });
  const valid = new Set(variantIds.map((v) => v.id));
  for (const img of existing) {
    const raw = formData.get(`imageVariant_${img.id}`);
    if (typeof raw !== "string") continue;
    const variantId = raw && valid.has(raw) ? raw : null;
    if (img.variantId !== variantId) {
      await prisma.productImage.update({ where: { id: img.id }, data: { variantId } });
    }
  }
  return { queued, stored };
}

async function syncColorVariants(productId: string, skuBase: string, formData: FormData) {
  const ids = formData.getAll("variantId").map(String);
  const colors = formData.getAll("variantColor").map(String);
  const hexes = formData.getAll("variantHex").map(String);
  const skus = formData.getAll("variantSku").map(String);
  const stocks = formData.getAll("variantStock").map(String);
  const existing = await prisma.productVariant.findMany({ where: { productId } });
  const keep = new Set<string>();
  const count = Math.max(ids.length, colors.length);

  for (let i = 0; i < count; i++) {
    const color = (colors[i] || "").trim() || "Default";
    const hex = swatchHex(color, hexes[i]);
    const stock = Math.max(0, Math.floor(Number(stocks[i] || 0)));
    const id = ids[i] || "";
    const skuHint = (skus[i] || "").trim() || `${skuBase}-${slugify(color).slice(0, 10) || i + 1}`;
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

  return prisma.productVariant.findMany({
    where: { productId },
    orderBy: { sortOrder: "asc" },
    select: { id: true },
  });
}

export type SaveProductState = { error?: string; id?: string } | null;

function touchProduct(productId: string, slug: string) {
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath(`/product/${slug}`);
}

export async function saveProduct(_prev: SaveProductState, formData: FormData): Promise<SaveProductState> {
  try {
    return await saveProductInner(formData);
  } catch (e) {
    unstable_rethrow(e);
    return { error: prismaMessage(e) };
  }
}

export async function uploadProductPhoto(formData: FormData): Promise<{ error?: string }> {
  try {
    await requireStaff();
    const productId = String(formData.get("productId") || "");
    const field = String(formData.get("field") || "photos");
    const file = formData.get("file");
    if (!productId) return { error: "Missing drape id." };
    if (!(file instanceof File) || !file.size) return {};
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: { orderBy: { sortOrder: "asc" }, select: { id: true } } },
    });
    if (!product) return { error: "That drape is gone. Open Catalog and add it again." };
    const urls = await saveUploads([file]);
    if (!urls.length) return { error: `${file.name} was skipped. Use JPEG or PNG under 8 MB.` };
    let variantId: string | null = null;
    const indexMatch = /^variantPhotos_(\d+)$/.exec(field);
    if (indexMatch) variantId = product.variants[Number(indexMatch[1])]?.id ?? null;
    const maxSort = await prisma.productImage.aggregate({ where: { productId }, _max: { sortOrder: true } });
    await prisma.productImage.create({
      data: {
        productId,
        variantId,
        url: urls[0],
        alt: product.name,
        sortOrder: (maxSort._max.sortOrder ?? -1) + 1,
      },
    });
    touchProduct(productId, product.slug);
    return {};
  } catch (e) {
    unstable_rethrow(e);
    return { error: prismaMessage(e) };
  }
}

async function saveProductInner(formData: FormData): Promise<SaveProductState> {
  await requireStaff();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "Name is required." };
  const slug = await uniqueSlug(String(formData.get("slug") || name), id || undefined);
  const pricePaise = rupeesToPaise(formData.get("price"));
  const mrpPaise = rupeesToPaise(formData.get("mrp")) || pricePaise;
  const collectionIds = formData.getAll("collectionId").map(String).filter(Boolean);

  const data = {
    name,
    slug,
    type: String(formData.get("type") || "Saree"),
    description: String(formData.get("description") || ""),
    craftStory: String(formData.get("craftStory") || ""),
    artisanNote: String(formData.get("artisanNote") || "") || null,
    giTag: String(formData.get("giTag") || "") || null,
    pricePaise,
    mrpPaise,
    hsn: String(formData.get("hsn") || "6211"),
    weave: String(formData.get("weave") || ""),
    fabric: String(formData.get("fabric") || ""),
    work: String(formData.get("work") || "None"),
    occasion: String(formData.get("occasion") || "Festive"),
    color: String(formData.get("variantColor") || formData.get("color") || ""),
    motif: String(formData.get("motif") || "") || null,
    border: String(formData.get("border") || "") || null,
    pallu: String(formData.get("pallu") || "") || null,
    lengthMeters: (() => {
      const n = Number(formData.get("lengthMeters"));
      return Number.isFinite(n) && n > 0 ? n : 6.2;
    })(),
    blousePiece: formData.get("blousePiece") === "on",
    weightFeel: String(formData.get("weightFeel") || "Medium"),
    care: String(formData.get("care") || "Dry clean"),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    madeToOrder: formData.get("madeToOrder") === "on",
    inStock: formData.get("inStock") !== "off",
  };

  if (id) {
    const sku = await uniqueSku(String(formData.get("sku") || data.color || "TAV"), id);
    await prisma.product.update({ where: { id }, data: { ...data, sku } });
    await prisma.collectionProduct.deleteMany({ where: { productId: id } });
    if (collectionIds.length) {
      await prisma.collectionProduct.createMany({
        data: collectionIds.map((collectionId) => ({ collectionId, productId: id })),
      });
    }
    const variantIds = await syncColorVariants(id, sku, formData);
    await attachVariantPhotos(id, name, variantIds, formData);
    touchProduct(id, slug);
    return { id };
  }

  const sku = await uniqueSku(String(formData.get("sku") || `TAV-${Date.now()}`));
  const created = await prisma.product.create({
    data: {
      ...data,
      sku,
      collections: collectionIds.length
        ? { create: collectionIds.map((collectionId) => ({ collectionId })) }
        : undefined,
    },
  });
  const variantIds = await syncColorVariants(created.id, sku, formData);
  await attachVariantPhotos(created.id, name, variantIds, formData);
  touchProduct(created.id, slug);
  return { id: created.id };
}

export async function deleteProductImage(formData: FormData) {
  await requireStaff();
  const imageId = String(formData.get("imageId"));
  const productId = String(formData.get("productId"));
  await prisma.productImage.delete({ where: { id: imageId } });
  revalidatePath(`/admin/products/${productId}`);
}

export async function deleteProduct(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const sold = await prisma.orderItem.count({ where: { productId: id } });
  if (sold) {
    await prisma.product.update({ where: { id }, data: { published: false } });
  } else {
    await prisma.wishlistItem.deleteMany({ where: { productId: id } });
    await prisma.cartItem.deleteMany({ where: { productId: id } });
    await prisma.product.delete({ where: { id } });
  }
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}
