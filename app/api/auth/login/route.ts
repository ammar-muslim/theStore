import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getDb } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور" },
        { status: 400 }
      );
    }

    if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
      const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase() || "";
      const expectedPassword = Buffer.from(process.env.SEED_ADMIN_PASSWORD || "", "utf8");
      const submittedPassword = Buffer.from(password, "utf8");
      const validPassword =
        expectedPassword.length > 0 &&
        submittedPassword.length === expectedPassword.length &&
        timingSafeEqual(submittedPassword, expectedPassword);

      if (email !== adminEmail || !validPassword) {
        return NextResponse.json(
          { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" },
          { status: 401 }
        );
      }

      await createSession(1);
      return NextResponse.json({
        user: {
          id: 1,
          name: process.env.SEED_ADMIN_NAME?.trim() || "مدير العرض",
          email: adminEmail,
          phone: null,
          role: "ADMIN",
          city: null,
          address: null,
        },
      });
    }

    const db = await getDb();
    const user = await db
      .prepare(
        `SELECT id, name, email, phone, password_hash, role, city, address, created_at
         FROM users WHERE LOWER(email) = ?`
      )
      .get(email) as Record<string, unknown> | undefined;

    if (!user || !verifyPassword(password, String(user.password_hash))) {
      return NextResponse.json(
        { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    if (process.env.NEXT_PUBLIC_DEMO_MODE === "true" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "تسجيل دخول العملاء غير متاح في نسخة العرض" }, { status: 403 });
    }

    await createSession(Number(user.id));

    return NextResponse.json({
      user: {
        id: Number(user.id),
        name: String(user.name),
        email: String(user.email),
        phone: user.phone ? String(user.phone) : null,
        role: String(user.role),
        city: user.city ? String(user.city) : null,
        address: user.address ? String(user.address) : null,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
