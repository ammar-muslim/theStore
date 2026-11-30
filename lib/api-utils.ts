import { NextResponse } from "next/server";

export function handleApiError(err: unknown) {
  const msg = err instanceof Error ? err.message : "INTERNAL_ERROR";
  if (msg === "UNAUTHORIZED") {
    return NextResponse.json({ error: "يجب تسجيل الدخول أولًا" }, { status: 401 });
  }
  if (msg === "FORBIDDEN") {
    return NextResponse.json({ error: "غير مصرح لك بالوصول إلى هذه الصفحة" }, { status: 403 });
  }
  console.error("API Error:", err);
  return NextResponse.json(
    { error: "حدث خطأ غير متوقع في الخادم" },
    { status: 500 }
  );
}

export function calculateCouponDiscount(code: string | null | undefined, subtotal: number): {
  valid: boolean;
  discount: number;
  normalizedCode: string | null;
} {
  if (!code || !code.trim()) {
    return { valid: false, discount: 0, normalizedCode: null };
  }
  const normalized = code.trim().toUpperCase();
  if (normalized === "2TECH10") {
    const discount = Math.min(Math.round(subtotal * 0.1), 2500);
    return { valid: true, discount, normalizedCode: normalized };
  }
  if (normalized === "WELCOME500" && subtotal >= 10000) {
    return { valid: true, discount: 500, normalizedCode: normalized };
  }
  return { valid: false, discount: 0, normalizedCode: null };
}
