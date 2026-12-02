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
    const bannerId = Number(id);
    const body = await req.json();

    const db = await getDb();
    const existing = await db.prepare(`SELECT * FROM banners WHERE id = ?`).get(bannerId);
    if (!existing) {
      return NextResponse.json({ error: "البانر غير موجود" }, { status: 404 });
    }

    await db.prepare(
      `UPDATE banners SET title = ?, subtitle = ?, badge_text = ?, cta_text = ?, cta_link = ?, image_url = ?, bg_color = ?, position = ?, sort_order = ?, is_active = ? WHERE id = ?`
    ).run(
      body.title !== undefined ? String(body.title).trim() : String(existing.title),
      body.subtitle !== undefined ? (body.subtitle ? String(body.subtitle).trim() : null) : existing.subtitle,
      body.badge_text !== undefined ? (body.badge_text ? String(body.badge_text).trim() : null) : existing.badge_text,
      body.cta_text !== undefined ? (body.cta_text ? String(body.cta_text).trim() : null) : existing.cta_text,
      body.cta_link !== undefined ? String(body.cta_link).trim() : String(existing.cta_link),
      body.image_url !== undefined ? String(body.image_url).trim() : String(existing.image_url),
      body.bg_color !== undefined ? String(body.bg_color).trim() : String(existing.bg_color),
      body.position !== undefined ? String(body.position) : String(existing.position),
      body.sort_order !== undefined ? Number(body.sort_order) : Number(existing.sort_order),
      body.is_active !== undefined ? (body.is_active ? 1 : 0) : Number(existing.is_active),
      bannerId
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
    await db.prepare(`DELETE FROM banners WHERE id = ?`).run(Number(id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
