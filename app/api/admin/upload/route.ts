import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

export const runtime = "nodejs";

const ALLOWED_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
    return NextResponse.json({ error: "لوحة الإدارة للقراءة فقط في نسخة العرض التجريبية" }, { status: 403 });
  }
  try {
    await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "لم يتم إرفاق ملف" }, { status: 400 });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "حجم الصورة يتجاوز الحد الأقصى (5 ميجابايت)" },
        { status: 400 }
      );
    }

    const extension = path.extname(file.name).toLowerCase() || ".png";
    if (!ALLOWED_EXTS.has(extension)) {
      return NextResponse.json(
        { error: "صيغة الملف غير مدعومة (المسموح: PNG, JPG, WEBP, SVG)" },
        { status: 400 }
      );
    }

    const filename = `img-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${extension}`;

    if (process.env.VERCEL === "1") {
      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        throw new Error("BLOB_READ_WRITE_TOKEN must be configured in Vercel");
      }
      const blob = await put(`madar-product-images/${filename}`, file, {
        access: "public",
        addRandomSuffix: false,
        contentType: file.type || "application/octet-stream",
      });
      return NextResponse.json({ url: blob.url }, { status: 201 });
    }

    const uploadsDir = process.env.UPLOADS_DIR || path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(path.join(uploadsDir, filename), Buffer.from(await file.arrayBuffer()));

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
