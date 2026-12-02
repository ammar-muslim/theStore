import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { queryProducts } from "@/lib/store-queries";
import { handleApiError } from "@/lib/api-utils";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const search = req.nextUrl.searchParams.get("q") || undefined;
    const result = await queryProducts({
      search,
      includeInactive: true,
      limit: 100,
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return NextResponse.json({ error: "لوحة الإدارة للقراءة فقط في نسخة العرض التجريبية" }, { status: 403 });
  }
  try {
    await requireAdmin();
    const body = await req.json();

    const name = String(body.name || "").trim();
    const sku = String(body.sku || "").trim();
    const brand = String(body.brand || "").trim();
    const categoryId = Number(body.category_id);
    const shortDescription = String(body.short_description || "").trim();
    const description = String(body.description || "").trim();
    const price = Number(body.price);
    const oldPrice = body.old_price ? Number(body.old_price) : null;
    const stock = Number(body.stock ?? 0);
    const warrantyMonths = Number(body.warranty_months ?? 12);
    const images = Array.isArray(body.images) && body.images.length > 0
      ? body.images.map(String)
      : ["/images/products/laptop-business.svg"];
    const specs = body.specs && typeof body.specs === "object" ? body.specs : {};

    if (!name || !sku || !brand || !categoryId || !description || Number.isNaN(price) || price <= 0) {
      return NextResponse.json(
        { error: "يرجى ملء جميع الحقول الأساسية للمنتج (الاسم، SKU، الماركة، التصنيف، الوصف، السعر)" },
        { status: 400 }
      );
    }

    const slugBase = body.slug ? slugify(String(body.slug)) : slugify(name);
    const slug = `${slugBase}-${Date.now().toString().slice(-4)}`;

    const db = await getDb();
    const res = await db
      .prepare(
        `INSERT INTO products (
          name, slug, sku, brand, category_id, short_description, description,
          specs_json, price, old_price, stock, images_json,
          is_featured, is_deal, is_new, is_active, warranty_months
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        slug,
        sku,
        brand,
        categoryId,
        shortDescription || null,
        description,
        JSON.stringify(specs),
        price,
        oldPrice && oldPrice > price ? oldPrice : null,
        Math.max(0, stock),
        JSON.stringify(images),
        body.is_featured ? 1 : 0,
        body.is_deal ? 1 : 0,
        body.is_new ? 1 : 0,
        body.is_active === false ? 0 : 1,
        warrantyMonths
      );

    return NextResponse.json({ id: Number(res.lastInsertRowid), slug }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message.includes("UNIQUE")) {
      return NextResponse.json(
        { error: "رمز SKU أو الرابط المختصر مستخدم لمنتج آخر" },
        { status: 409 }
      );
    }
    return handleApiError(err);
  }
}
