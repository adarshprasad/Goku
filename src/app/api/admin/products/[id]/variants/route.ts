import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { syncColorVariants } from "@/lib/sync-color-variants";
import type { VariantDraft } from "@/lib/variants-form";

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const role = session?.user?.role;
  if (role !== "ADMIN" && role !== "STAFF") {
    return NextResponse.json({ error: "You need an atelier login for this." }, { status: 401 });
  }
  const { id } = await ctx.params;
  const product = await prisma.product.findUnique({ where: { id }, select: { sku: true } });
  if (!product) return NextResponse.json({ error: "Drape not found." }, { status: 404 });
  const body = (await req.json().catch(() => null)) as { variants?: VariantDraft[] } | null;
  const variants = Array.isArray(body?.variants) ? body.variants : [];
  if (!variants.length) {
    return NextResponse.json({ error: "Add at least one colour." }, { status: 400 });
  }
  const variantIds = await syncColorVariants(id, product.sku, variants);
  return NextResponse.json({ ok: true, variantIds });
}
