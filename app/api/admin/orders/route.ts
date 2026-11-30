import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAllOrders } from "@/lib/store-queries";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    await requireAdmin();
    const orders = getAllOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}
