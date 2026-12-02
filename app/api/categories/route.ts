import { NextResponse } from "next/server";
import { getCategoryTree } from "@/lib/store-queries";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const categories = await getCategoryTree(false);
    return NextResponse.json({ categories });
  } catch (err) {
    return handleApiError(err);
  }
}
