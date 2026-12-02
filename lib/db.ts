import fs from "node:fs";
import path from "node:path";
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { createClient as createRemoteClient } from "@libsql/client/web";
import type { Client, InValue, Transaction } from "@libsql/client";
import { seedDatabase } from "./seed";
import { seedDemoData } from "./demo-data";

const transactionContext = new AsyncLocalStorage<Transaction | undefined>();
const DEMO_DB_FILE = `/tmp/2tech-store-demo-${randomUUID()}.db`;

function normalizeArgs(args: unknown[]): InValue[] {
  return args.map((value) => value === undefined ? null : value as InValue);
}

export class StoreDb {
  constructor(private readonly client: Client) {}

  prepare(sql: string) {
    return {
      get: async (...args: unknown[]) => {
        const executor = transactionContext.getStore() ?? this.client;
        const result = await executor.execute({ sql, args: normalizeArgs(args) });
        return result.rows[0] as unknown as Record<string, unknown> | undefined;
      },
      all: async (...args: unknown[]) => {
        const executor = transactionContext.getStore() ?? this.client;
        const result = await executor.execute({ sql, args: normalizeArgs(args) });
        return result.rows as unknown as Array<Record<string, unknown>>;
      },
      run: async (...args: unknown[]) => {
        const executor = transactionContext.getStore() ?? this.client;
        const result = await executor.execute({ sql, args: normalizeArgs(args) });
        return { lastInsertRowid: result.lastInsertRowid ?? BigInt(0), changes: result.rowsAffected };
      },
    };
  }

  async exec(sql: string): Promise<void> {
    const command = sql.trim().replace(/;$/, "").toUpperCase();
    if (command === "BEGIN IMMEDIATE" || command === "BEGIN") {
      const tx = await this.client.transaction("write");
      transactionContext.enterWith(tx);
      return;
    }
    if (command === "COMMIT") {
      const tx = transactionContext.getStore();
      if (tx) await tx.commit();
      transactionContext.enterWith(undefined);
      return;
    }
    if (command === "ROLLBACK") {
      const tx = transactionContext.getStore();
      if (tx) await tx.rollback();
      transactionContext.enterWith(undefined);
      return;
    }
    const tx = transactionContext.getStore();
    if (tx) await tx.executeMultiple(sql);
    else await this.client.executeMultiple(sql);
  }
}

const globalForDb = globalThis as unknown as {
  __storeDb?: StoreDb;
  __storeDbInitializing?: Promise<StoreDb>;
  __storeDbInitialized?: Promise<void>;
};

function resolveDbPath(): string {
  // Vercel's function filesystem is ephemeral and only /tmp is writable.
  // In portfolio demo mode the catalog is seeded per warm function instance;
  // all write operations are disabled or simulated by the API layer.
  const defaultPath = process.env.VERCEL === "1"
    ? DEMO_DB_FILE
    : "./data/store.db";
  const configured = process.env.DATABASE_PATH || defaultPath;
  return path.isAbsolute(configured)
    ? configured
    : path.join(/*turbopackIgnore: true*/ process.cwd(), configured);
}

async function initSchema(db: StoreDb): Promise<void> {
  await db.exec(`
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

async function migrateLegacySeedData(db: StoreDb): Promise<void> {
  const legacyStore = await db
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

  await db.exec("BEGIN IMMEDIATE");
  try {
    const deleteOrders = db.prepare(
      `DELETE FROM orders WHERE order_number IN (?, ?, ?, ?)
       OR user_id IN (SELECT id FROM users WHERE email IN (?, ?, ?, ?))`
    );
    await deleteOrders.run(
      "2T-2026-1001", "2T-2026-1002", "2T-2026-1003", "2T-2026-1004",
      ...demoEmails
    );
    await db.prepare(
      `DELETE FROM users WHERE email IN (?, ?, ?, ?)`
    ).run(...demoEmails);

    await db.prepare(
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
      await migrateProduct.run(newSku, oldSku);
      const product = await selectProduct.get(newSku) as { id: number; specs_json: string } | undefined;
      if (!product) continue;
      await refreshReviews.run(newSku);
      try {
        const specs = JSON.parse(product.specs_json) as Record<string, string>;
        for (const key of Object.keys(specs)) {
          if (/ضمان|warranty/i.test(key)) delete specs[key];
        }
        await migrateSpecs.run(JSON.stringify(specs), product.id);
      } catch {
        await migrateSpecs.run("{}", product.id);
      }
    }

    await db.prepare(
      `UPDATE products SET description = ? WHERE sku = 'MD-AC-CAR15'`
    ).run("تكييف هواء بتقنية الانفرتر مع أوضاع تبريد وتدفئة. راجع ملصق الطاقة ومتطلبات التركيب وتوافق الكهرباء قبل الشراء.");
    await db.prepare(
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
    for (const banner of banners) await updateBanner.run(...banner);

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
    for (const [key, value] of Object.entries(settings)) await upsertSetting.run(key, value);

    await db.exec("COMMIT");
  } catch (error) {
    await db.exec("ROLLBACK");
    throw error;
  }
}

export async function getDb(): Promise<StoreDb> {
  const isVercelDemo =
    process.env.VERCEL === "1" && process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  // Publish the initialization promise before the first await so concurrent
  // requests inside one function instance share a single database connection.
  if (!globalForDb.__storeDb) {
    if (!globalForDb.__storeDbInitializing) {
      globalForDb.__storeDbInitializing = (async () => {
        let client: Client;
        if (isVercelDemo) {
          // Each Vercel function gets its own copy of the pre-seeded, read-only
          // portfolio snapshot. This avoids concurrent SQLite writes during
          // cold starts and keeps demo data deterministic across functions.
          const dbPath = resolveDbPath();
          fs.mkdirSync(path.dirname(dbPath), { recursive: true });
          const snapshotPath = path.join(process.cwd(), "data", "demo-store.db");
          if (!fs.existsSync(dbPath)) {
            if (!fs.existsSync(snapshotPath)) {
              throw new Error("The portfolio demo database snapshot is missing from the deployment");
            }
            fs.copyFileSync(snapshotPath, dbPath);
          }
          const { createClient: createLocalClient } = await import("@libsql/client");
          client = createLocalClient({
            url: `file:${dbPath}`,
            intMode: "number",
          });
        } else {
          const configuredUrl = process.env.TURSO_DATABASE_URL;
          if (configuredUrl && !process.env.TURSO_AUTH_TOKEN) {
            throw new Error("TURSO_AUTH_TOKEN must be configured with TURSO_DATABASE_URL");
          }
          if (configuredUrl) {
            client = createRemoteClient({
              url: configuredUrl,
              authToken: process.env.TURSO_AUTH_TOKEN,
              intMode: "number",
            });
          } else {
            const dbPath = resolveDbPath();
            fs.mkdirSync(path.dirname(dbPath), { recursive: true });
            const { createClient: createLocalClient } = await import("@libsql/client");
            client = createLocalClient({
              url: `file:${dbPath}`,
              intMode: "number",
            });
          }
        }
        const db = new StoreDb(client);
        globalForDb.__storeDb = db;
        return db;
      })();
    }
    await globalForDb.__storeDbInitializing;
  }

  // The Vercel portfolio database is a pre-seeded snapshot. Never run schema
  // migrations or seed writes against it at request time.
  if (!isVercelDemo) {
    if (!globalForDb.__storeDbInitialized) {
      globalForDb.__storeDbInitialized = (async () => {
        const db = globalForDb.__storeDb!;
        await initSchema(db);
        await migrateLegacySeedData(db);
        await seedDatabase(db);
        await seedDemoData(db);
      })();
    }
    await globalForDb.__storeDbInitialized;
  }

  return globalForDb.__storeDb!;
}

