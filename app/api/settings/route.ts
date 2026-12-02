import { NextResponse } from "next/server";
import { getStoreSettings } from "@/lib/store-queries";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    const settings = await getStoreSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
