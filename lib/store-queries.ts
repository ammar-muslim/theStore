import { getDb } from "./db";
import type {
  Banner,
  Category,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  Review,
  ShippingMethod,
  StoreSettings,
} from "./types";
import { safeJsonParse } from "./utils";

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    sku: String(row.sku),
    brand: String(row.brand),
    category_id: Number(row.category_id),
    category_name: row.category_name ? String(row.category_name) : undefined,
    category_slug: row.category_slug ? String(row.category_slug) : undefined,
    short_description: row.short_description ? String(row.short_description) : null,
    description: String(row.description),
    specs: safeJsonParse<Record<string, string>>(row.specs_json as string, {}),
    price: Number(row.price),
    old_price: row.old_price !== null && row.old_price !== undefined ? Number(row.old_price) : null,
    stock: Number(row.stock),
    rating: Number(row.rating),
    review_count: Number(row.review_count),
    images: safeJsonParse<string[]>(row.images_json as string, []),
    is_featured: Boolean(row.is_featured),
    is_deal: Boolean(row.is_deal),
    is_new: Boolean(row.is_new),
    is_active: Boolean(row.is_active),
    warranty_months: Number(row.warranty_months),
    created_at: String(row.created_at),
  };
}

function mapCategory(row: Record<string, unknown>): Category {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    parent_id: row.parent_id !== null && row.parent_id !== undefined ? Number(row.parent_id) : null,
    description: row.description ? String(row.description) : null,
    image_url: row.image_url ? String(row.image_url) : null,
    icon: row.icon ? String(row.icon) : null,
    sort_order: Number(row.sort_order),
    is_active: Number(row.is_active),
    product_count: row.product_count !== undefined ? Number(row.product_count) : undefined,
  };
}

function mapBanner(row: Record<string, unknown>): Banner {
  return {
    id: Number(row.id),
    title: String(row.title),
    subtitle: row.subtitle ? String(row.subtitle) : null,
    badge_text: row.badge_text ? String(row.badge_text) : null,
    cta_text: row.cta_text ? String(row.cta_text) : null,
    cta_link: String(row.cta_link),
    image_url: String(row.image_url),
    bg_color: String(row.bg_color),
    position: row.position as Banner["position"],
    sort_order: Number(row.sort_order),
    is_active: Boolean(row.is_active),
  };
}

export async function getCategoryTree(includeInactive = false): Promise<Category[]> {
  const db = await getDb();
  const where = includeInactive ? "" : "WHERE c.is_active = 1";
  const rows = await db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS product_count
       FROM categories c
       ${where}
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all();

  const all = rows.map(mapCategory);
  const byId = new Map<number, Category>();
  for (const cat of all) {
    cat.children = [];
    byId.set(cat.id, cat);
  }

  const roots: Category[] = [];
  for (const cat of all) {
    if (cat.parent_id && byId.has(cat.parent_id)) {
      byId.get(cat.parent_id)!.children!.push(cat);
    } else {
      roots.push(cat);
    }
  }
  return roots;
}

export async function getAllCategoriesFlat(includeInactive = false): Promise<Category[]> {
  const db = await getDb();
  const where = includeInactive ? "" : "WHERE c.is_active = 1";
  const rows = await db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
       FROM categories c
       ${where}
       ORDER BY c.sort_order ASC, c.id ASC`
    )
    .all();
  return rows.map(mapCategory);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const db = await getDb();
  const row = await db
    .prepare(`SELECT * FROM categories WHERE slug = ? AND is_active = 1`)
    .get(slug);
  return row ? mapCategory(row) : null;
}

export interface ProductQueryOptions {
  search?: string;
  categorySlug?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  dealsOnly?: boolean;
  featuredOnly?: boolean;
  newOnly?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "rating" | "discount";
  limit?: number;
  offset?: number;
  includeInactive?: boolean;
}

export async function queryProducts(opts: ProductQueryOptions = {}): Promise<{
  products: Product[];
  total: number;
  brands: string[];
}> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (!opts.includeInactive) {
    conditions.push("p.is_active = 1");
  }

  if (opts.search && opts.search.trim()) {
    const q = `%${opts.search.trim()}%`;
    conditions.push(
      "(p.name LIKE ? OR p.brand LIKE ? OR p.sku LIKE ? OR p.short_description LIKE ? OR c.name LIKE ?)"
    );
    params.push(q, q, q, q, q);
  }

  if (opts.categorySlug) {
    const cat = await db
      .prepare(`SELECT id FROM categories WHERE slug = ?`)
      .get(opts.categorySlug) as { id: number } | undefined;
    if (cat) {
      const subRows = await db
        .prepare(`SELECT id FROM categories WHERE parent_id = ?`)
        .all(cat.id) as Array<{ id: number }>;
      const ids = [cat.id, ...subRows.map((r) => Number(r.id))];
      const placeholders = ids.map(() => "?").join(",");
      conditions.push(`p.category_id IN (${placeholders})`);
      params.push(...ids);
    } else {
      return { products: [], total: 0, brands: [] };
    }
  }

  if (opts.brand && opts.brand.trim()) {
    conditions.push("LOWER(p.brand) = LOWER(?)");
    params.push(opts.brand.trim());
  }

  if (typeof opts.minPrice === "number" && !Number.isNaN(opts.minPrice)) {
    conditions.push("p.price >= ?");
    params.push(opts.minPrice);
  }
  if (typeof opts.maxPrice === "number" && !Number.isNaN(opts.maxPrice)) {
    conditions.push("p.price <= ?");
    params.push(opts.maxPrice);
  }

  if (opts.inStockOnly) conditions.push("p.stock > 0");
  if (opts.dealsOnly) conditions.push("(p.is_deal = 1 OR (p.old_price IS NOT NULL AND p.old_price > p.price))");
  if (opts.featuredOnly) conditions.push("p.is_featured = 1");
  if (opts.newOnly) conditions.push("p.is_new = 1");

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderSql = "ORDER BY p.id DESC";
  switch (opts.sort) {
    case "price_asc":
      orderSql = "ORDER BY p.price ASC";
      break;
    case "price_desc":
      orderSql = "ORDER BY p.price DESC";
      break;
    case "rating":
      orderSql = "ORDER BY p.rating DESC, p.review_count DESC";
      break;
    case "discount":
      orderSql =
        "ORDER BY CASE WHEN p.old_price > p.price THEN (p.old_price - p.price) / p.old_price ELSE 0 END DESC";
      break;
    default:
      orderSql = "ORDER BY p.is_featured DESC, p.id DESC";
  }

  const countRow = await db
    .prepare(
      `SELECT COUNT(*) AS cnt FROM products p LEFT JOIN categories c ON c.id = p.category_id ${whereSql}`
    )
    .get(...params) as { cnt: number };

  const limit = opts.limit ?? 24;
  const offset = opts.offset ?? 0;

  const rows = await db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereSql}
       ${orderSql}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  const brandRows = await db
    .prepare(`SELECT DISTINCT brand FROM products WHERE is_active = 1 ORDER BY brand ASC`)
    .all() as Array<{ brand: string }>;

  return {
    products: rows.map(mapProduct),
    total: Number(countRow.cnt),
    brands: brandRows.map((b) => String(b.brand)),
  };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = await getDb();
  const row = await db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? AND p.is_active = 1`
    )
    .get(slug);
  return row ? mapProduct(row) : null;
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const db = await getDb();
  const rows = await db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.is_active = 1 AND p.id != ? AND (p.category_id = ? OR p.brand = ?)
       ORDER BY CASE WHEN p.category_id = ? THEN 0 ELSE 1 END, p.rating DESC
       LIMIT ?`
    )
    .all(product.id, product.category_id, product.brand, product.category_id, limit);
  return rows.map(mapProduct);
}

export async function getProductReviews(productId: number): Promise<Review[]> {
  const db = await getDb();
  const rows = await db
    .prepare(
      `SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC`
    )
    .all(productId);
  return rows.map((r) => ({
    id: Number(r.id),
    product_id: Number(r.product_id),
    user_id: r.user_id !== null && r.user_id !== undefined ? Number(r.user_id) : null,
    author_name: String(r.author_name),
    rating: Number(r.rating),
    comment: String(r.comment),
    created_at: String(r.created_at),
  }));
}

export async function getActiveBanners(position?: Banner["position"]): Promise<Banner[]> {
  const db = await getDb();
  const sql = position
    ? `SELECT * FROM banners WHERE is_active = 1 AND position = ? ORDER BY sort_order ASC, id ASC`
    : `SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`;
  const rows = position ? await db.prepare(sql).all(position) : await db.prepare(sql).all();
  return rows.map(mapBanner);
}

export async function getAllBanners(): Promise<Banner[]> {
  const db = await getDb();
  const rows = await db
    .prepare(`SELECT * FROM banners ORDER BY position ASC, sort_order ASC, id ASC`)
    .all();
  return rows.map(mapBanner);
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const db = await getDb();
  const rows = await db.prepare(`SELECT key, value FROM store_settings`).all() as Array<{
    key: string;
    value: string;
  }>;
  const map = new Map(rows.map((r) => [r.key, r.value]));

  return {
    store_name: map.get("store_name") || "مدار للإلكترونيات | MADAR ELECTRONICS",
    store_tagline: map.get("store_tagline") || "أجهزة وتقنيات لكل يوم",
    hotline: map.get("hotline") || "",
    support_email: map.get("support_email") || "",
    shipping_fee: Number(map.get("shipping_fee") || "95"),
    free_shipping_threshold: Number(map.get("free_shipping_threshold") || "5000"),
    payment_mode: (map.get("payment_mode") === "LIVE" ? "LIVE" : "MOCK_SAFE"),
    enable_cod: map.get("enable_cod") !== "false",
    enable_card: map.get("enable_card") === "true",
    enable_valu: map.get("enable_valu") === "true",
    enable_bank_installment: map.get("enable_bank_installment") === "true",
    enable_home_delivery: map.get("enable_home_delivery") !== "false",
    enable_store_pickup: map.get("enable_store_pickup") === "true",
    branches: safeJsonParse<string[]>(map.get("branches"), []),
    announcement_text:
      map.get("announcement_text") ||
      "تصفّح المنتجات وتحقق من السعر والتوفر قبل إرسال طلبك",
  };
}

async function attachOrderItems(orders: Order[]): Promise<Order[]> {
  if (orders.length === 0) return orders;
  const db = await getDb();
  const placeholders = orders.map(() => "?").join(",");
  const itemRows = await db
    .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`)
    .all(...orders.map((o) => o.id));

  const byOrder = new Map<number, OrderItem[]>();
  for (const r of itemRows) {
    const oid = Number(r.order_id);
    if (!byOrder.has(oid)) byOrder.set(oid, []);
    byOrder.get(oid)!.push({
      id: Number(r.id),
      order_id: oid,
      product_id: r.product_id !== null && r.product_id !== undefined ? Number(r.product_id) : null,
      product_name: String(r.product_name),
      product_sku: String(r.product_sku),
      product_image: r.product_image ? String(r.product_image) : null,
      unit_price: Number(r.unit_price),
      quantity: Number(r.quantity),
      line_total: Number(r.line_total),
    });
  }
  return orders.map((o) => ({ ...o, items: byOrder.get(o.id) || [] }));
}

function mapOrder(r: Record<string, unknown>): Order {
  return {
    id: Number(r.id),
    order_number: String(r.order_number),
    user_id: r.user_id !== null && r.user_id !== undefined ? Number(r.user_id) : null,
    customer_name: String(r.customer_name),
    customer_email: String(r.customer_email),
    customer_phone: String(r.customer_phone),
    governorate: String(r.governorate),
    city: String(r.city),
    address: String(r.address),
    notes: r.notes ? String(r.notes) : null,
    shipping_method: r.shipping_method as ShippingMethod,
    pickup_branch: r.pickup_branch ? String(r.pickup_branch) : null,
    payment_method: r.payment_method as PaymentMethod,
    payment_status: r.payment_status as PaymentStatus,
    status: r.status as OrderStatus,
    subtotal: Number(r.subtotal),
    shipping_fee: Number(r.shipping_fee),
    discount_amount: Number(r.discount_amount),
    total: Number(r.total),
    coupon_code: r.coupon_code ? String(r.coupon_code) : null,
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  };
}

export async function getUserOrders(userId: number): Promise<Order[]> {
  const db = await getDb();
  const rows = await db
    .prepare(`SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC`)
    .all(userId);
  return attachOrderItems(rows.map(mapOrder));
}

export async function getAllOrders(): Promise<Order[]> {
  const db = await getDb();
  const rows = await db
    .prepare(`SELECT * FROM orders ORDER BY created_at DESC, id DESC`)
    .all();
  return attachOrderItems(rows.map(mapOrder));
}
