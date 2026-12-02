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
    const catId = Number(id);
    const body = await req.json();

    const db = await getDb();
    const existing = await db.prepare(`SELECT * FROM categories WHERE id = ?`).get(catId);
    if (!existing) {
      return NextResponse.json({ error: "التصنيف غير موجود" }, { status: 404 });
    }

    await db.prepare(
      `UPDATE categories SET name = ?, parent_id = ?, description = ?, image_url = ?, sort_order = ?, is_active = ? WHERE id = ?`
    ).run(
      body.name !== undefined ? String(body.name).trim() : String(existing.name),
      body.parent_id !== undefined ? (body.parent_id ? Number(body.parent_id) : null) : existing.parent_id,
      body.description !== undefined ? String(body.description || "").trim() : existing.description,
      body.image_url !== undefined ? String(body.image_url).trim() : existing.image_url,
      body.sort_order !== undefined ? Number(body.sort_order) : Number(existing.sort_order),
      body.is_active !== undefined ? (body.is_active ? 1 : 0) : Number(existing.is_active),
      catId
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
    const catId = Number(id);
    const db = await getDb();
    const countRow = await db
      .prepare(`SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?`)
      .get(catId) as { cnt: number };
    if (countRow.cnt > 0) {
      return NextResponse.json(
        { error: `لا يمكن حذف تصنيف يحتوي على ${countRow.cnt} منتجات. انقل المنتجات أولًا.` },
        { status: 400 }
      );
    }
    await db.prepare(`DELETE FROM categories WHERE id = ?`).run(catId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
