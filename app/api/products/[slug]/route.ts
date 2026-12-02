import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug, getProductReviews, getRelatedProducts } from "@/lib/store-queries";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(decodeURIComponent(slug));
    if (!product) {
      return NextResponse.json({ error: "المنتج غير موجود" }, { status: 404 });
    }
    const reviews = await getProductReviews(product.id);
    const related = await getRelatedProducts(product, 4);
    return NextResponse.json({ product, reviews, related });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
      return NextResponse.json({ error: "إضافة التقييمات غير مفعّلة في نسخة العرض التجريبية" }, { status: 403 });
    }
    const { slug } = await context.params;
    const product = await getProductBySlug(decodeURIComponent(slug));
    if (!product) {
      return NextResponse.json({ error: "المنتج غير موجود" }, { status: 404 });
    }

    const user = await getCurrentUser();
    const body = await req.json();
    const authorName = String(body.author_name || user?.name || "").trim();
    const rating = Number(body.rating);
    const comment = String(body.comment || "").trim();

    if (!authorName || authorName.length < 2) {
      return NextResponse.json({ error: "يرجى كتابة الاسم" }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "التقييم يجب أن يكون بين 1 و 5" }, { status: 400 });
    }
    if (!comment || comment.length < 5) {
      return NextResponse.json({ error: "يرجى كتابة تعليق لا يقل عن 5 أحرف" }, { status: 400 });
    }

    const db = await getDb();
    await db.prepare(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, comment)
       VALUES (?, ?, ?, ?, ?)`
    ).run(product.id, user?.id ?? null, authorName, rating, comment);

    const agg = await db
      .prepare(
        `SELECT COUNT(*) AS cnt, AVG(rating) AS avg_rating FROM reviews WHERE product_id = ?`
      )
      .get(product.id) as { cnt: number; avg_rating: number };

    await db.prepare(
      `UPDATE products SET rating = ?, review_count = ? WHERE id = ?`
    ).run(Math.round(Number(agg.avg_rating) * 10) / 10, Number(agg.cnt), product.id);

    const reviews = await getProductReviews(product.id);
    return NextResponse.json({ reviews }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
