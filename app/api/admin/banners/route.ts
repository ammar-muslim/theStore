import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAllBanners } from "@/lib/store-queries";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    await requireAdmin();
    const banners = await getAllBanners();
    return NextResponse.json({ banners });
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
    const title = String(body.title || "").trim();
    const subtitle = body.subtitle ? String(body.subtitle).trim() : null;
    const badgeText = body.badge_text ? String(body.badge_text).trim() : null;
    const ctaText = body.cta_text ? String(body.cta_text).trim() : "تسوّق الآن";
    const ctaLink = String(body.cta_link || "/products").trim();
    const imageUrl = String(body.image_url || "/images/banners/hero-mega.svg").trim();
    const bgColor = String(body.bg_color || "#18181b").trim();
    const position = ["HERO", "PROMO_GRID", "STRIP"].includes(String(body.position))
      ? String(body.position)
      : "HERO";
    const sortOrder = Number(body.sort_order ?? 1);

    if (!title) {
      return NextResponse.json({ error: "عنوان البانر مطلوب" }, { status: 400 });
    }

    const db = await getDb();
    const res = await db
      .prepare(
        `INSERT INTO banners (title, subtitle, badge_text, cta_text, cta_link, image_url, bg_color, position, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      )
      .run(title, subtitle, badgeText, ctaText, ctaLink, imageUrl, bgColor, position, sortOrder);

    return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
