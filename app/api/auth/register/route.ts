import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
      return NextResponse.json({ error: "إنشاء الحسابات غير متاح في نسخة العرض التجريبية" }, { status: 403 });
    }
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");
    const city = String(body.city || "").trim();
    const address = String(body.address || "").trim();

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "يرجى إدخال الاسم الكامل (حرفين على الأقل)" },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "يرجى إدخال بريد إلكتروني صحيح" },
        { status: 400 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const existing = await db
      .prepare(`SELECT id FROM users WHERE LOWER(email) = ?`)
      .get(email);
    if (existing) {
      return NextResponse.json(
        { error: "هذا البريد الإلكتروني مسجل بالفعل" },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const res = await db
      .prepare(
        `INSERT INTO users (name, email, phone, password_hash, role, city, address)
         VALUES (?, ?, ?, ?, 'CUSTOMER', ?, ?)`
      )
      .run(name, email, phone || null, passwordHash, city || null, address || null);

    const userId = Number(res.lastInsertRowid);
    await createSession(userId);

    return NextResponse.json(
      {
        user: {
          id: userId,
          name,
          email,
          phone: phone || null,
          role: "CUSTOMER",
          city: city || null,
          address: address || null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
