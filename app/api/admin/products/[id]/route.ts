import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return NextResponse.json({ error: "لوحة الإدارة للقراءة فقط في نسخة العرض التجريبية" }, { status: 403 });
  }
  try {
    await requireAdmin();
    const { id } = await context.params;
    const productId = Number(id);
    const body = await req.json();

    const db = await getDb();
    const existing = await db.prepare(`SELECT * FROM products WHERE id = ?`).get(productId);
    if (!existing) {
      return NextResponse.json({ error: "المنتج غير موجود" }, { status: 404 });
    }

    const name = body.name !== undefined ? String(body.name).trim() : String(existing.name);
    const sku = body.sku !== undefined ? String(body.sku).trim() : String(existing.sku);
    const brand = body.brand !== undefined ? String(body.brand).trim() : String(existing.brand);
    const categoryId = body.category_id !== undefined ? Number(body.category_id) : Number(existing.category_id);
    const shortDescription =
      body.short_description !== undefined
        ? String(body.short_description || "").trim()
        : (existing.short_description as string | null);
    const description =
      body.description !== undefined ? String(body.description).trim() : String(existing.description);
    const price = body.price !== undefined ? Number(body.price) : Number(existing.price);
    const oldPrice =
      body.old_price !== undefined
        ? body.old_price
          ? Number(body.old_price)
          : null
        : (existing.old_price as number | null);
    const stock = body.stock !== undefined ? Math.max(0, Number(body.stock)) : Number(existing.stock);
    const warrantyMonths =
      body.warranty_months !== undefined ? Number(body.warranty_months) : Number(existing.warranty_months);
    const imagesJson =
      body.images !== undefined ? JSON.stringify(body.images) : String(existing.images_json);
    const specsJson =
      body.specs !== undefined ? JSON.stringify(body.specs) : String(existing.specs_json);

    await db.prepare(
      `UPDATE products SET
        name = ?, sku = ?, brand = ?, category_id = ?, short_description = ?,
        description = ?, specs_json = ?, price = ?, old_price = ?, stock = ?,
        images_json = ?, is_featured = ?, is_deal = ?, is_new = ?, is_active = ?, warranty_months = ?
       WHERE id = ?`
    ).run(
      name,
      sku,
      brand,
      categoryId,
      shortDescription || null,
      description,
      specsJson,
      price,
      oldPrice && oldPrice > price ? oldPrice : null,
      stock,
      imagesJson,
      body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : Number(existing.is_featured),
      body.is_deal !== undefined ? (body.is_deal ? 1 : 0) : Number(existing.is_deal),
      body.is_new !== undefined ? (body.is_new ? 1 : 0) : Number(existing.is_new),
      body.is_active !== undefined ? (body.is_active ? 1 : 0) : Number(existing.is_active),
      warrantyMonths,
      productId
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return NextResponse.json({ error: "لوحة الإدارة للقراءة فقط في نسخة العرض التجريبية" }, { status: 403 });
  }
  try {
    await requireAdmin();
    const { id } = await context.params;
    const db = await getDb();
    await db.prepare(`DELETE FROM products WHERE id = ?`).run(Number(id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
