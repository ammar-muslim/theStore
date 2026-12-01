import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

const ALLOWED_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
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

    const origExt = path.extname(file.name).toLowerCase() || ".png";
    if (!ALLOWED_EXTS.has(origExt)) {
      return NextResponse.json(
        { error: "صيغة الملف غير مدعومة (المسموح: PNG, JPG, WEBP, SVG)" },
        { status: 400 }
      );
    }

    const uploadsDir = process.env.UPLOADS_DIR || path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadsDir, { recursive: true });

    const filename = `img-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${origExt}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(uploadsDir, filename), buffer);

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
