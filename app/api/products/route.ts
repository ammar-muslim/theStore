import { NextRequest, NextResponse } from "next/server";
import { queryProducts } from "@/lib/store-queries";
import { handleApiError } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const result = await queryProducts({
      search: sp.get("q") || undefined,
      categorySlug: sp.get("category") || undefined,
      brand: sp.get("brand") || undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      inStockOnly: sp.get("inStock") === "1",
      dealsOnly: sp.get("deals") === "1",
      featuredOnly: sp.get("featured") === "1",
      newOnly: sp.get("new") === "1",
      sort: (sp.get("sort") as "newest" | "price_asc" | "price_desc" | "rating" | "discount") || "newest",
      limit: sp.get("limit") ? Math.min(Number(sp.get("limit")), 100) : 24,
      offset: sp.get("offset") ? Number(sp.get("offset")) : 0,
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
