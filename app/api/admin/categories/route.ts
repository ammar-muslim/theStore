import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAllCategoriesFlat } from "@/lib/store-queries";
import { handleApiError } from "@/lib/api-utils";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();
    const categories = await getAllCategoriesFlat(true);
    return NextResponse.json({ categories });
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
    const parentId = body.parent_id ? Number(body.parent_id) : null;
    const description = body.description ? String(body.description).trim() : null;
    const imageUrl = body.image_url ? String(body.image_url).trim() : "/images/categories/laptops.svg";
    const icon = body.icon ? String(body.icon).trim() : "Package";
    const sortOrder = Number(body.sort_order ?? 0);

    if (!name) {
      return NextResponse.json({ error: "اسم التصنيف مطلوب" }, { status: 400 });
    }

    const slugBase = body.slug ? slugify(String(body.slug)) : slugify(name);
    const slug = `${slugBase}-${Date.now().toString().slice(-3)}`;

    const db = await getDb();
    const res = await db
      .prepare(
        `INSERT INTO categories (name, slug, parent_id, description, image_url, icon, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(name, slug, parentId, description, imageUrl, icon, sortOrder);

    return NextResponse.json({ id: Number(res.lastInsertRowid), slug }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
