import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seedDatabase } from "./seed";
import { seedDemoData } from "./demo-data";

const globalForDb = globalThis as unknown as {
  __storeDb?: DatabaseSync;
  __storeDbInitialized?: boolean;
};

function resolveDbPath(): string {
  const configured = process.env.DATABASE_PATH || "./data/store.db";
  return path.isAbsolute(configured)
    ? configured
    : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'CUSTOMER' CHECK(role IN ('ADMIN', 'CUSTOMER')),
      city TEXT,
      address TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      description TEXT,
      image_url TEXT,
      icon TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      brand TEXT NOT NULL,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      short_description TEXT,
      description TEXT NOT NULL,
      specs_json TEXT NOT NULL DEFAULT '{}',
      price REAL NOT NULL,
      old_price REAL,
      stock INTEGER NOT NULL DEFAULT 0,
      rating REAL NOT NULL DEFAULT 4.5,
      review_count INTEGER NOT NULL DEFAULT 0,
      images_json TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_deal INTEGER NOT NULL DEFAULT 0,
      is_new INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      warranty_months INTEGER NOT NULL DEFAULT 12,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT,
      badge_text TEXT,
      cta_text TEXT,
      cta_link TEXT NOT NULL,
      image_url TEXT NOT NULL,
      bg_color TEXT NOT NULL DEFAULT '#191919',
      position TEXT NOT NULL DEFAULT 'HERO' CHECK(position IN ('HERO', 'PROMO_GRID', 'STRIP')),
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      governorate TEXT NOT NULL,
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      notes TEXT,
      shipping_method TEXT NOT NULL,
      pickup_branch TEXT,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'PENDING',
      status TEXT NOT NULL DEFAULT 'PENDING',
      subtotal REAL NOT NULL,
      shipping_fee REAL NOT NULL,
      discount_amount REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      coupon_code TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      product_sku TEXT NOT NULL,
      product_image TEXT,
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      line_total REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'NEW',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  `);
}

function migrateLegacySeedData(db: DatabaseSync): void {
  const legacyStore = db
    .prepare(`SELECT value FROM store_settings WHERE key = 'store_name'`)
    .get() as { value: string } | undefined;
  if (legacyStore?.value !== "تو تك مصر | 2Tech Egypt") return;

  const legacySkus = [
    "2T-LAP-LOQ15", "2T-MAC-AIRM3", "2T-LAP-VIC16", "2T-LAP-DEL3530",
    "2T-MOB-IP16PM", "2T-MOB-S24U", "2T-MOB-RN13P", "2T-TAB-IPADM2",
    "2T-AUD-XM5", "2T-TV-SAM55Q", "2T-TV-LG65U", "2T-AUD-JBL500",
    "2T-GAM-PS5SLIM", "2T-GAM-LOGIPRO", "2T-MON-MSIG27", "2T-AC-CAR15",
    "2T-KIT-DL685", "2T-NET-AX53",
  ];
  const demoEmails = [
    "admin@2tech.eg",
    "customer@2tech.eg",
    "sara.mahmoud@example.com",
    "karim.tarek@example.com",
  ];

  db.exec("BEGIN IMMEDIATE");
  try {
    const deleteOrders = db.prepare(
      `DELETE FROM orders WHERE order_number IN (?, ?, ?, ?)
       OR user_id IN (SELECT id FROM users WHERE email IN (?, ?, ?, ?))`
    );
    deleteOrders.run(
      "2T-2026-1001", "2T-2026-1002", "2T-2026-1003", "2T-2026-1004",
      ...demoEmails
    );
    db.prepare(
      `DELETE FROM users WHERE email IN (?, ?, ?, ?)`
    ).run(...demoEmails);

    db.prepare(
      `DELETE FROM reviews WHERE comment IN (?, ?, ?, ?)`
    ).run(
      "لابتوب ممتاز جداً في الألعاب والمونتاج، التبريد هادئ والتوصيل وصلني في يومين فقط.",
      "أفضل مواصفات مقابل سعر، كارت 4060 بيشغل كل الألعاب على أعلى إعدادات.",
      "الآيفون أصلي بضمان الوكيل والتغليف ممتاز، والدفع عند الاستلام كان مريحًا.",
      "بلايستيشن 5 سليم وصل سليم وبضمان رسمي ومعاه ذراع إضافية من عروض المتجر."
    );

    const migrateProduct = db.prepare(
      `UPDATE products SET sku = ?, old_price = NULL, stock = CASE WHEN stock > 0 THEN stock ELSE 12 END, rating = 0,
       review_count = 0, is_deal = 0, is_new = 0, warranty_months = 0
       WHERE sku = ?`
    );
    const refreshReviews = db.prepare(
      `UPDATE products SET
       rating = COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE product_id = products.id), 0),
       review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = products.id)
       WHERE sku = ?`
    );
    const migrateSpecs = db.prepare(`UPDATE products SET specs_json = ? WHERE id = ?`);
    const selectProduct = db.prepare(`SELECT id, specs_json FROM products WHERE sku = ?`);
    for (const oldSku of legacySkus) {
      const newSku = oldSku.replace(/^2T-/, "MD-");
      migrateProduct.run(newSku, oldSku);
      const product = selectProduct.get(newSku) as { id: number; specs_json: string } | undefined;
      if (!product) continue;
      refreshReviews.run(newSku);
      try {
        const specs = JSON.parse(product.specs_json) as Record<string, string>;
        for (const key of Object.keys(specs)) {
          if (/ضمان|warranty/i.test(key)) delete specs[key];
        }
        migrateSpecs.run(JSON.stringify(specs), product.id);
      } catch {
        migrateSpecs.run("{}", product.id);
      }
    }

    db.prepare(
      `UPDATE products SET description = ? WHERE sku = 'MD-AC-CAR15'`
    ).run("تكييف هواء بتقنية الانفرتر مع أوضاع تبريد وتدفئة. راجع ملصق الطاقة ومتطلبات التركيب وتوافق الكهرباء قبل الشراء.");
    db.prepare(
      `UPDATE categories SET description = ? WHERE slug = 'mobile-tablet'`
    ).run("هواتف ذكية وأجهزة تابلت وساعات ذكية للاستخدام اليومي");

    const updateBanner = db.prepare(
      `UPDATE banners SET title = ?, subtitle = ?, badge_text = ?, cta_text = ?, cta_link = ? WHERE title = ?`
    );
    const banners = [
      ["اكتشف عالم الأجهزة والتقنية", "تصفّح أجهزة الحوسبة والهواتف والصوتيات والأجهزة المنزلية", "كتالوج المنتجات", "تصفّح المنتجات", "/products", "ميجا عروض الإلكترونيات — خصومات تصل إلى 30%"],
      ["جهّز مساحة الألعاب والعمل", "أجهزة كمبيوتر وملحقات وشاشات للاستخدام المنزلي والمكتبي", "أجهزة وملحقات", "تصفّح القسم", "/category/gaming", "عالم الجيمنج الاحترافي بين يديك"],
      ["حلول تقنية للمنزل", "تصفّح أجهزة المطبخ والشاشات والمنتجات المنزلية المتاحة", "للمنزل", "تصفّح القسم", "/category/home-appliances", "أجهزة المنزل الذكية والتكييفات"],
      ["أجهزة Apple", "تصفّح أجهزة Apple ومواصفاتها المتاحة في الكتالوج", "تعرّف على المنتجات", "تصفّح Apple", "/products?brand=Apple", "عروض آبل الرسمية"],
      ["الشاشات والصوتيات", "قارن بين الشاشات وأنظمة الصوت حسب المواصفات المعروضة", "تصفّح الفئة", "عرض المنتجات", "/category/tv-audio", "شاشات QLED & 4K"],
    ];
    for (const banner of banners) updateBanner.run(...banner);

    const upsertSetting = db.prepare(
      `INSERT INTO store_settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
    );
    const settings: Record<string, string> = {
      store_name: "مدار للإلكترونيات | MADAR ELECTRONICS",
      store_tagline: "أجهزة وتقنيات لكل يوم",
      hotline: "",
      support_email: "",
      enable_store_pickup: "false",
      announcement_text: "تصفّح المنتجات وتحقق من السعر والتوفر قبل إرسال طلبك",
      branches: "[]",
    };
    for (const [key, value] of Object.entries(settings)) upsertSetting.run(key, value);

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__storeDb) {
    const dbPath = resolveDbPath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    globalForDb.__storeDb = new DatabaseSync(dbPath);
  }

  if (!globalForDb.__storeDbInitialized) {
    initSchema(globalForDb.__storeDb);
    migrateLegacySeedData(globalForDb.__storeDb);
    seedDatabase(globalForDb.__storeDb);
    seedDemoData(globalForDb.__storeDb);
    globalForDb.__storeDbInitialized = true;
  }

  return globalForDb.__storeDb;
}

