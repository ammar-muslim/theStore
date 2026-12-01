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

