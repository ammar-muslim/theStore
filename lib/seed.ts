import type { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./password";

export function seedDatabase(db: DatabaseSync): void {
  const existingUsers = db
    .prepare(`SELECT COUNT(*) AS cnt FROM users`)
    .get() as { cnt: number };

  if (existingUsers.cnt > 0) return;

  // 1. Seed Users (Admin + Customers)
  const insertUser = db.prepare(
    `INSERT INTO users (name, email, phone, password_hash, role, city, address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  const adminPass = hashPassword("Admin@2Tech2026");
  const customerPass = hashPassword("Customer@2Tech2026");

  const adminRes = insertUser.run(
    "أحمد المدير",
    "admin@2tech.eg",
    "01000001642",
    adminPass,
    "ADMIN",
    "القاهرة",
    "مدينة نصر - شارع عباس العقاد"
  );
  const cust1Res = insertUser.run(
    "محمد علي حسن",
    "customer@2tech.eg",
    "01012345678",
    customerPass,
    "CUSTOMER",
    "القاهرة",
    "المعادي - شارع 9، عمارة 42"
  );
  const cust2Res = insertUser.run(
    "سارة محمود إبراهيم",
    "sara.mahmoud@example.com",
    "01122334455",
    customerPass,
    "CUSTOMER",
    "الجيزة",
    "الشيخ زايد - الحي الرابع"
  );
  const cust3Res = insertUser.run(
    "كريم طارق الشريف",
    "karim.tarek@example.com",
    "01299887766",
    customerPass,
    "CUSTOMER",
    "الإسكندرية",
    "سموحة - شارع فوزي معاذ"
  );
  void adminRes;

  // 2. Seed Categories & Subcategories (2B Egypt inspired)
  const insertCat = db.prepare(
    `INSERT INTO categories (name, slug, parent_id, description, image_url, icon, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
  );

  const cLaptops = Number(
    insertCat.run(
      "كمبيوتر ولابتوب",
      "computers-laptops",
      null,
      "أحدث أجهزة اللابتوب للدراسة والعمل والألعاب والشاشات والطابعات",
      "/images/categories/laptops.svg",
      "Laptop",
      1
    ).lastInsertRowid
  );
  const cMobile = Number(
    insertCat.run(
      "موبايل وتابلت",
      "mobile-tablet",
      null,
      "هواتف ذكية وأجهزة تابلت وساعات ذكية بضمان الوكيل الرسمي",
      "/images/categories/mobiles.svg",
      "Smartphone",
      2
    ).lastInsertRowid
  );
  const cTv = Number(
    insertCat.run(
      "تليفزيونات وصوتيات",
      "tv-audio",
      null,
      "شاشات سمارت 4K وQLED وأنظمة الصوت المنزلية",
      "/images/categories/tv.svg",
      "Tv",
      3
    ).lastInsertRowid
  );
  const cAppliances = Number(
    insertCat.run(
      "أجهزة منزلية وتكييفات",
      "home-appliances",
      null,
      "تكييفات انفرتر وثلاجات وغسالات وأجهزة المطبخ الحديثة",
      "/images/categories/appliances.svg",
      "Wind",
      4
    ).lastInsertRowid
  );
  const cGaming = Number(
    insertCat.run(
      "ألعاب الفيديو والجيمنج",
      "gaming",
      null,
      "منصات بلايستيشن وإكسسوارات الجيمنج الاحترافية",
      "/images/categories/gaming.svg",
      "Gamepad2",
      5
    ).lastInsertRowid
  );
  const cNetwork = Number(
    insertCat.run(
      "شبكات وملحقات",
      "networking-accessories",
      null,
      "راوترات Wi-Fi 6، هاردات خارجية، ماوس وكيبورد، وشواحن أصلية",
      "/images/categories/accessories.svg",
      "Wifi",
      6
    ).lastInsertRowid
  );

  // Subcategories
  const subGamingLap = Number(
    insertCat.run("لابتوب جيمينج", "gaming-laptops", cLaptops, "أجهزة لابتوب بكروت شاشة RTX للألعاب والتصميم", "/images/products/laptop-gaming.svg", "Cpu", 1).lastInsertRowid
  );
  const subWorkLap = Number(
    insertCat.run("لابتوب للأعمال والدراسة", "business-laptops", cLaptops, "أداء مستقر وخفيف الوزن للطلاب والشركات", "/images/products/laptop-business.svg", "Briefcase", 2).lastInsertRowid
  );
  const subMac = Number(
    insertCat.run("ماك بوك", "macbook", cLaptops, "أجهزة Apple MacBook Air و MacBook Pro بمعالجات M", "/images/products/macbook.svg", "Laptop", 3).lastInsertRowid
  );
  const subMonitors = Number(
    insertCat.run("شاشات وطابعات", "monitors-printers", cLaptops, "شاشات جيمينج ومكتبية وطابعات ليزر وألوان", "/images/products/monitor.svg", "Monitor", 4).lastInsertRowid
  );
  const subPhones = Number(
    insertCat.run("موبايلات", "smartphones", cMobile, "أحدث موبايلات أبل وسامسونج وشاومي وهونر", "/images/products/phone-flagship.svg", "Smartphone", 1).lastInsertRowid
  );
  const subTablets = Number(
    insertCat.run("تابلت", "tablets", cMobile, "أجهزة iPad وتابلت أندرويد للعمل والدراسة", "/images/products/tablet.svg", "Tablet", 2).lastInsertRowid
  );
  const subWearables = Number(
    insertCat.run("ساعات ذكية وسماعات", "wearables-audio", cMobile, "ساعات ذكية وسماعات لاسلكية عازلة للضوضاء", "/images/products/headset.svg", "Headphones", 3).lastInsertRowid
  );
  const subSmartTv = Number(
    insertCat.run("شاشات سمارت 4K", "smart-tvs", cTv, "شاشات QLED وOLED و4K UHD بأحجام متنوعة", "/images/products/tv-qled.svg", "Tv", 1).lastInsertRowid
  );
  const subSound = Number(
    insertCat.run("ساوند بار وصوتيات", "soundbars", cTv, "مكبرات صوت ومسارح منزلية", "/images/products/soundbar.svg", "Speaker", 2).lastInsertRowid
  );
  const subAC = Number(
    insertCat.run("تكييفات انفرتر", "air-conditioners", cAppliances, "تكييفات موفرة للطاقة بتبريد فائق السرعة", "/images/products/ac-inverter.svg", "Wind", 1).lastInsertRowid
  );
  const subKitchen = Number(
    insertCat.run("أجهزة مطبخ وقهوة", "kitchen-coffee", cAppliances, "ماكينات قهوة وإير فراير وأجهزة مطبخ ذكية", "/images/products/coffee-maker.svg", "Coffee", 2).lastInsertRowid
  );
  const subConsoles = Number(
    insertCat.run("منصات ألعاب", "consoles", cGaming, "PlayStation 5 وأذرع التحكم والألعاب", "/images/products/console-ps5.svg", "Gamepad2", 1).lastInsertRowid
  );
  const subGamingGear = Number(
    insertCat.run("إكسسوارات جيمنج", "gaming-gear", cGaming, "كيبورد ميكانيكال وماوس احترافي وسماعات محيطية", "/images/products/gaming-gear.svg", "Keyboard", 2).lastInsertRowid
  );

  // 3. Seed 18 Realistic Products
  const insertProduct = db.prepare(`
    INSERT INTO products (
      name, slug, sku, brand, category_id, short_description, description,
      specs_json, price, old_price, stock, rating, review_count,
      images_json, is_featured, is_deal, is_new, is_active, warranty_months
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const productsSeed: Array<{
    name: string;
    slug: string;
    sku: string;
    brand: string;
    category_id: number;
    short: string;
    desc: string;
    specs: Record<string, string>;
    price: number;
    old_price: number | null;
    stock: number;
    rating: number;
    review_count: number;
    images: string[];
    featured: number;
    deal: number;
    isNew: number;
    warranty: number;
  }> = [
    {
      name: "لابتوب لينوفو LOQ 15IRX9 جيمنج - Intel Core i7-13650HX - RTX 4060 8GB",
      slug: "lenovo-loq-15irx9-i7-rtx4060",
      sku: "2T-LAP-LOQ15",
      brand: "Lenovo",
      category_id: subGamingLap,
      short: "شاشة 15.6 بوصة FHD 144Hz، رام 16GB DDR5، هارد 512GB NVMe SSD",
      desc: "احصل على قوة أداء استثنائية في الألعاب وبرامج الجرافيك والمونتاج مع لابتوب Lenovo LOQ 15IRX9 المزود بمعالج Intel Core i7 من الجيل الثالث عشر وكارت شاشة NVIDIA GeForce RTX 4060 سعة 8 جيجابايت مع نظام تبريد متطور.",
      specs: {
        "المعالج": "Intel Core i7-13650HX (14 نواة)",
        "كارت الشاشة": "NVIDIA GeForce RTX 4060 8GB GDDR6",
        "الذاكرة العشوائية": "16GB DDR5-4800",
        "التخزين": "512GB M.2 NVMe PCIe 4.0 SSD",
        "الشاشة": "15.6 بوصة FHD IPS 144Hz 100% sRGB",
        "الضمان": "24 شهر ضمان الوكيل الرسمي"
      },
      price: 54999,
      old_price: 62500,
      stock: 14,
      rating: 4.8,
      review_count: 32,
      images: ["/images/products/laptop-gaming.svg", "/images/products/laptop-gaming-2.svg"],
      featured: 1,
      deal: 1,
      isNew: 1,
      warranty: 24,
    },
    {
      name: "أبل ماك بوك إير 13 بوصة - شريحة Apple M3 - 256GB SSD - رمادي فلكي",
      slug: "apple-macbook-air-13-m3-256gb",
      sku: "2T-MAC-AIRM3",
      brand: "Apple",
      category_id: subMac,
      short: "شاشة Liquid Retina 13.6 بوصة، رام 16GB، بطارية تدوم حتى 18 ساعة",
      desc: "تصميم فائق النحافة والخفة بدون مروحة وبأداء مذهل بفضل شريحة Apple M3 ثمانية النواة. مثالي للمبرمجين، المصممين، ورجال الأعمال مع كاميرا FaceTime HD 1080p وصوت مكاني ثلاثي الأبعاد.",
      specs: {
        "المعالج": "Apple M3 Chip (8-Core CPU / 8-Core GPU)",
        "الذاكرة الموحدة": "16GB Unified Memory",
        "التخزين": "256GB SSD فائق السرعة",
        "الشاشة": "13.6 بوصة Liquid Retina True Tone",
        "البطارية": "حتى 18 ساعة تشغيل متواصل",
        "الضمان": "12 شهر ضمان أبل الرسمي"
      },
      price: 59900,
      old_price: 65000,
      stock: 9,
      rating: 4.9,
      review_count: 45,
      images: ["/images/products/macbook.svg", "/images/products/laptop-business.svg"],
      featured: 1,
      deal: 1,
      isNew: 1,
      warranty: 12,
    },
    {
      name: "لابتوب اتش بي Victus 16 - Ryzen 7 7840HS - RTX 4050 - شاشة 144Hz",
      slug: "hp-victus-16-ryzen7-rtx4050",
      sku: "2T-LAP-VIC16",
      brand: "HP",
      category_id: subGamingLap,
      short: "رام 16GB DDR5، هارد 1TB SSD، لوحة مفاتيح بإضاءة خلفية",
      desc: "توازن مثالي بين السعر والأداء العالي مع معالج AMD Ryzen 7 وكارت RTX 4050 وشاشة واسعة 16.1 بوصة بمعدل تحديث 144 هرتز.",
      specs: {
        "المعالج": "AMD Ryzen 7 7840HS",
        "كارت الشاشة": "NVIDIA GeForce RTX 4050 6GB",
        "الذاكرة العشوائية": "16GB DDR5",
        "التخزين": "1TB NVMe SSD",
        "الشاشة": "16.1 بوصة FHD IPS 144Hz",
        "الضمان": "12 شهر ضمان الوكيل"
      },
      price: 46500,
      old_price: 51000,
      stock: 11,
      rating: 4.7,
      review_count: 19,
      images: ["/images/products/laptop-gaming-2.svg", "/images/products/laptop-gaming.svg"],
      featured: 0,
      deal: 1,
      isNew: 0,
      warranty: 12,
    },
    {
      name: "لابتوب ديل Inspiron 15 3530 - Core i5-1335U - 8GB - 512GB SSD",
      slug: "dell-inspiron-15-3530-i5",
      sku: "2T-LAP-DEL3530",
      brand: "Dell",
      category_id: subWorkLap,
      short: "خفيف وعملي للجامعة والعمل المكتبي، شاشة 15.6 بوصة FHD 120Hz",
      desc: "جهاز موثوق للاستخدام اليومي، الاجتماعات، والعمل المكتبي والدراسي مع معالج Intel Core i5 الجيل 13 وقرص SSD سريع.",
      specs: {
        "المعالج": "Intel Core i5-1335U الجيل الثالث عشر",
        "الذاكرة العشوائية": "8GB DDR4",
        "التخزين": "512GB M.2 PCIe NVMe SSD",
        "الشاشة": "15.6 بوصة FHD WVA 120Hz",
        "الوزن": "1.65 كجم",
        "الضمان": "12 شهر ضمان الوكيل"
      },
      price: 23499,
      old_price: 26200,
      stock: 25,
      rating: 4.5,
      review_count: 27,
      images: ["/images/products/laptop-business.svg", "/images/products/macbook.svg"],
      featured: 1,
      deal: 0,
      isNew: 0,
      warranty: 12,
    },
    {
      name: "آيفون 16 برو ماكس 256 جيجابايت - تيتانيوم صحراوي - 5G",
      slug: "iphone-16-pro-max-256gb-desert",
      sku: "2T-MOB-IP16PM",
      brand: "Apple",
      category_id: subPhones,
      short: "شاشة 6.9 بوصة Super Retina XDR، شريحة A18 Pro، كاميرا 48MP",
      desc: "أقوى هواتف أبل بتصميم تيتانيوم متين، زر التحكم الجديد بالكاميرا، تصوير فيديو 4K بمعدل 120 إطار في الثانية، وبطارية تدوم طوال اليوم.",
      specs: {
        "الشاشة": "6.9 بوصة LTPO Super Retina XDR 120Hz",
        "المعالج": "Apple A18 Pro (3nm)",
        "التخزين": "256GB NVMe",
        "الكاميرا الخلفية": "ثلاثية 48MP + 48MP + 12MP Periscope 5x",
        "الشبكات": "5G / Wi-Fi 7 / eSIM",
        "الضمان": "12 شهر ضمان أبل الرسمي"
      },
      price: 71900,
      old_price: 76500,
      stock: 8,
      rating: 4.9,
      review_count: 61,
      images: ["/images/products/phone-flagship.svg", "/images/products/phone-android.svg"],
      featured: 1,
      deal: 1,
      isNew: 1,
      warranty: 12,
    },
    {
      name: "سامسونج جالاكسي S24 ألترا 5G - 256 جيجابايت - 12 جيجا رام",
      slug: "samsung-galaxy-s24-ultra-256gb",
      sku: "2T-MOB-S24U",
      brand: "Samsung",
      category_id: subPhones,
      short: "هيكل تيتانيوم مع قلم S-Pen، ذكاء اصطناعي Galaxy AI، كاميرا 200MP",
      desc: "تجربة أندرويد الرائدة مع شاشة Dynamic AMOLED 2X مضادة للانعكاس، معالج Snapdragon 8 Gen 3، ومزايا الترجمة وتعديل الصور بالذكاء الاصطناعي.",
      specs: {
        "الشاشة": "6.8 بوصة Dynamic AMOLED 2X QHD+ 120Hz",
        "المعالج": "Snapdragon 8 Gen 3 for Galaxy",
        "الذاكرة والتخزين": "12GB RAM + 256GB",
        "الكاميرا": "200MP رئيسية + زوم بصري 5x و100x Space Zoom",
        "البطارية": "5000 مللي أمبير - شحن سريع 45 واط",
        "الضمان": "12 شهر ضمان سامسونج مصر"
      },
      price: 53999,
      old_price: 59999,
      stock: 16,
      rating: 4.8,
      review_count: 54,
      images: ["/images/products/phone-android.svg", "/images/products/phone-flagship.svg"],
      featured: 1,
      deal: 1,
      isNew: 0,
      warranty: 12,
    },
    {
      name: "شاومي ريدمي نوت 13 برو 5G - 256 جيجابايت - 8 جيجا رام",
      slug: "xiaomi-redmi-note-13-pro-5g",
      sku: "2T-MOB-RN13P",
      brand: "Xiaomi",
      category_id: subPhones,
      short: "كاميرا 200MP OIS، شاشة AMOLED 120Hz، شحن توربو 67 واط",
      desc: "أفضل قيمة مقابل سعر في الفئة المتوسطة العليا مع شاشة 1.5K AMOLED، بصمة مدمجة بالشاشة، ومقاومة رذاذ الماء IP54.",
      specs: {
        "الشاشة": "6.67 بوصة AMOLED 1.5K 120Hz",
        "المعالج": "Snapdragon 7s Gen 2",
        "الذاكرة والتخزين": "8GB RAM + 256GB",
        "الكاميرا": "200MP OIS + 8MP + 2MP",
        "البطارية": "5100 مللي أمبير + شاحن 67W بالعلبة",
        "الضمان": "12 شهر ضمان الوكيل"
      },
      price: 16499,
      old_price: 18500,
      stock: 34,
      rating: 4.6,
      review_count: 41,
      images: ["/images/products/phone-android.svg"],
      featured: 0,
      deal: 1,
      isNew: 1,
      warranty: 12,
    },
    {
      name: "أبل آيباد إير 11 بوصة M2 - 128 جيجابايت Wi-Fi - أزرق",
      slug: "apple-ipad-air-11-m2-128gb",
      sku: "2T-TAB-IPADM2",
      brand: "Apple",
      category_id: subTablets,
      short: "شريحة Apple M2 القوية، دعم Apple Pencil Pro، شاشة Liquid Retina",
      desc: "جهاز لوحي خفيف الوزن ومثالي للرسم، الملاحظات، التصميم، ومشاهدة المحتوى بجودة عالية.",
      specs: {
        "الشاشة": "11 بوصة Liquid Retina",
        "المعالج": "Apple M2",
        "التخزين": "128GB",
        "الاتصال": "Wi-Fi 6E + USB-C",
        "الضمان": "12 شهر ضمان أبل"
      },
      price: 31500,
      old_price: 34000,
      stock: 12,
      rating: 4.9,
      review_count: 15,
      images: ["/images/products/tablet.svg"],
      featured: 1,
      deal: 0,
      isNew: 1,
      warranty: 12,
    },
    {
      name: "سماعة سوني WH-1000XM5 لاسلكية عازلة للضوضاء - أسود",
      slug: "sony-wh-1000xm5-anc-black",
      sku: "2T-AUD-XM5",
      brand: "Sony",
      category_id: subWearables,
      short: "أفضل عزل ضوضاء احترافي، بطارية 30 ساعة، صوت Hi-Res",
      desc: "استمتع بعزل ضوضاء رائد في فئته بفضل 8 ميكروفونات ومعالجين مخصصين، مع راحة فائقة للعمل والسفر.",
      specs: {
        "العزل": "Active Noise Cancellation متقدم بـ 8 ميكروفونات",
        "البطارية": "حتى 30 ساعة مع شحن سريع",
        "الاتصال": "Bluetooth 5.2 Multipoint",
        "الميكروفون": "عزل صوتي للمكالمات بتقنية AI",
        "الضمان": "12 شهر ضمان الوكيل"
      },
      price: 17999,
      old_price: 20500,
      stock: 18,
      rating: 4.9,
      review_count: 29,
      images: ["/images/products/headset.svg"],
      featured: 1,
      deal: 1,
      isNew: 0,
      warranty: 12,
    },
    {
      name: "شاشة سامسونج سمارت 55 بوصة QLED 4K - موديل Q60D",
      slug: "samsung-55-qled-4k-q60d",
      sku: "2T-TV-SAM55Q",
      brand: "Samsung",
      category_id: subSmartTv,
      short: "ألوان Quantum Dot بنسبة 100%، معالج Quantum 4K Lite، تصميم AirSlim",
      desc: "ألوان غنية وتفاصيل فائقة الوضوح بدقة 4K UHD مع نظام Tizen الذكي المدمج لتطبيقات نتفليكس ويوتيوب وشاهد.",
      specs: {
        "المقاس": "55 بوصة QLED",
        "الدقة": "4K UHD (3840 × 2160)",
        "معدل التحديث": "60Hz + Motion Xcelerator",
        "النظام": "Tizen Smart TV",
        "المنافذ": "3x HDMI + 2x USB + Wi-Fi + Bluetooth",
        "الضمان": "24 شهر ضمان سامسونج مصر"
      },
      price: 28999,
      old_price: 33500,
      stock: 10,
      rating: 4.7,
      review_count: 23,
      images: ["/images/products/tv-qled.svg"],
      featured: 1,
      deal: 1,
      isNew: 1,
      warranty: 24,
    },
    {
      name: "شاشة إل جي 65 بوصة 4K UHD سمارت WebOS - ريموت ماجيك",
      slug: "lg-65-4k-uhd-smart-webos",
      sku: "2T-TV-LG65U",
      brand: "LG",
      category_id: subSmartTv,
      short: "معالج α5 AI 4K Gen7، دعم HDR10 Pro، ريموت ماجيك بالتحكم الصوتي",
      desc: "تجربة سينمائية متكاملة لغرفة المعيشة بقياس 65 بوصة وصوت AI Sound Pro المحيطي.",
      specs: {
        "المقاس": "65 بوصة LED 4K",
        "المعالج": "α5 AI Processor 4K Gen7",
        "النظام": "webOS Smart TV",
        "الملحقات": "Magic Remote مرفق",
        "الضمان": "24 شهر ضمان LG مصر"
      },
      price: 31499,
      old_price: 35900,
      stock: 7,
      rating: 4.8,
      review_count: 14,
      images: ["/images/products/tv-qled.svg"],
      featured: 0,
      deal: 1,
      isNew: 0,
      warranty: 24,
    },
    {
      name: "ساوند بار JBL Bar 500 بقوة 590 واط - Dolby Atmos لاسلكي",
      slug: "jbl-bar-500-dolby-atmos-590w",
      sku: "2T-AUD-JBL500",
      brand: "JBL",
      category_id: subSound,
      short: "صب ووفر لاسلكي 10 بوصة، تقنية MultiBeam وDolby Atmos",
      desc: "صوت محيطي حقيقي للأفلام والمباريات مع باس عميق وقوة إجمالية 590 واط.",
      specs: {
        "القوة": "590 واط",
        "التقنية": "Dolby Atmos & MultiBeam",
        "الصب ووفر": "10 بوصة لاسلكي",
        "التوصيل": "HDMI eARC / Wi-Fi / AirPlay / Bluetooth",
        "الضمان": "12 شهر ضمان الوكيل"
      },
      price: 21500,
      old_price: 24999,
      stock: 9,
      rating: 4.7,
      review_count: 11,
      images: ["/images/products/soundbar.svg"],
      featured: 0,
      deal: 0,
      isNew: 1,
      warranty: 12,
    },
    {
      name: "سوني بلايستيشن 5 سليم (PS5 Slim) نسخة الأقراص 1TB + ذراع DualSense",
      slug: "sony-playstation-5-slim-disc-1tb",
      sku: "2T-GAM-PS5SLIM",
      brand: "Sony",
      category_id: subConsoles,
      short: "مساحة 1 تيرابايت SSD، دقة تصل إلى 4K 120fps، ضمان الوكيل",
      desc: "أحدث إصدار نحيف من PlayStation 5 بمحرك أقراص قابل للفصل وسرعة تحميل فائقة وتقنية Ray Tracing وذراع DualSense التفاعلي.",
      specs: {
        "السعة": "1TB Custom NVMe SSD",
        "الأداء": "حتى 4K 120Hz / 8K Output",
        "الإصدار": "Slim Disc Edition",
        "المحتويات": "جهاز PS5 Slim + ذراع DualSense + كابل HDMI 2.1",
        "الضمان": "12 شهر ضمان سوني الرسمي"
      },
      price: 31999,
      old_price: 35500,
      stock: 15,
      rating: 4.9,
      review_count: 58,
      images: ["/images/products/console-ps5.svg", "/images/products/gaming-gear.svg"],
      featured: 1,
      deal: 1,
      isNew: 1,
      warranty: 12,
    },
    {
      name: "باندل جيمنج لوجيتك G Pro X كيبورد ميكانيكال + ماوس G502 Hero",
      slug: "logitech-gaming-bundle-keyboard-mouse",
      sku: "2T-GAM-LOGIPRO",
      brand: "Logitech",
      category_id: subGamingGear,
      short: "إضاءة LIGHTSYNC RGB، مستشعر 25K DPI، مفاتيح GX الميكانيكية",
      desc: "طقم احترافي للاعبي الرياضات الإلكترونية يجمع بين الدقة القصوى وسرعة الاستجابة.",
      specs: {
        "الماوس": "Logitech G502 Hero (25,600 DPI)",
        "الكيبورد": "ميكانيكال بإضاءة RGB كاملة",
        "التوصيل": "USB سلكي فائق السرعة 1ms",
        "الضمان": "24 شهر ضمان لوجيتك"
      },
      price: 5499,
      old_price: 6400,
      stock: 28,
      rating: 4.8,
      review_count: 22,
      images: ["/images/products/gaming-gear.svg"],
      featured: 0,
      deal: 1,
      isNew: 0,
      warranty: 24,
    },
    {
      name: "شاشة جيمنج MSI G274F - 27 بوصة FHD IPS - 180Hz - 1ms",
      slug: "msi-g274f-27-gaming-monitor-180hz",
      sku: "2T-MON-MSIG27",
      brand: "MSI",
      category_id: subMonitors,
      short: "لوحة Rapid IPS، معدل تحديث 180Hz، دعم NVIDIA G-SYNC Compatible",
      desc: "سلاسة فائقة في ألعاب الشوتر والسرعة مع ألوان دقيقة وزوايا رؤية واسعة.",
      specs: {
        "المقاس": "27 بوصة Rapid IPS",
        "الدقة": "1920 × 1080 FHD",
        "معدل التحديث": "180Hz",
        "زمن الاستجابة": "1ms GtG",
        "المنافذ": "2x HDMI 2.0 + 1x DisplayPort 1.2",
        "الضمان": "24 شهر ضمان MSI"
      },
      price: 9499,
      old_price: 10999,
      stock: 19,
      rating: 4.7,
      review_count: 17,
      images: ["/images/products/monitor.svg"],
      featured: 1,
      deal: 1,
      isNew: 1,
      warranty: 24,
    },
    {
      name: "تكييف كاريير اوبتيماكس انفرتر 1.5 حصان بارد ساخن",
      slug: "carrier-optimax-inverter-1-5hp",
      sku: "2T-AC-CAR15",
      brand: "Carrier",
      category_id: subAC,
      short: "موفر للكهرباء حتى 50%، تشغيل صامت، فلتر تنقية الهواء بلازما",
      desc: "أداء تبريد وتدفئة فائق للأجواء المصرية مع تقنية الانفرتر الموفرة للطاقة وخدمة تركيب مجانية في القاهرة والجيزة.",
      specs: {
        "القدرة": "1.5 حصان (12000 BTU)",
        "النوع": "بارد / ساخن - انفرتر",
        "توفير الطاقة": "كفاءة طاقة A+++",
        "الفريون": "R410A صديق للبيئة",
        "الضمان": "5 سنوات ضمان كاريير الرسمي"
      },
      price: 26900,
      old_price: 29500,
      stock: 12,
      rating: 4.8,
      review_count: 37,
      images: ["/images/products/ac-inverter.svg"],
      featured: 1,
      deal: 0,
      isNew: 0,
      warranty: 60,
    },
    {
      name: "ماكينة قهوة إسبريسو ديلونجي ديديكا EC685 - ستانلس ستيل",
      slug: "delonghi-dedica-ec685-espresso",
      sku: "2T-KIT-DL685",
      brand: "DeLonghi",
      category_id: subKitchen,
      short: "ضغط 15 بار، عصا تبخير للكابتشينو، تصميم نحيف 15 سم",
      desc: "حضّر الإسبريسو والكابتشينو الاحترافي في منزلك خلال ثوانٍ بفضل نظام التسخين السريع Thermoblock.",
      specs: {
        "الضغط": "15 بار احترافي",
        "القوة": "1300 واط",
        "الخزان": "1.1 لتر قابل للإزالة",
        "الهيكل": "ستانلس ستيل مقاوم للصدأ",
        "الضمان": "24 شهر ضمان الوكيل"
      },
      price: 11299,
      old_price: 13200,
      stock: 20,
      rating: 4.9,
      review_count: 48,
      images: ["/images/products/coffee-maker.svg"],
      featured: 1,
      deal: 1,
      isNew: 0,
      warranty: 24,
    },
    {
      name: "راوتر تي بي لينك Archer AX53 ثنائي النطاق Wi-Fi 6 - سرعة AX3000",
      slug: "tplink-archer-ax53-wifi6-ax3000",
      sku: "2T-NET-AX53",
      brand: "TP-Link",
      category_id: cNetwork,
      short: "تغطية قوية بـ 4 هوائيات، سرعة تصل إلى 3000Mbps، دعم Mesh",
      desc: "مثالي للألعاب بدون تقطيع وبث الفيديو 4K في جميع أنحاء المنزل مع تقنية OFDMA وحماية HomeShield.",
      specs: {
        "المعيار": "Wi-Fi 6 (802.11ax) AX3000",
        "السرعة": "2402Mbps (5GHz) + 574Mbps (2.4GHz)",
        "المنافذ": "1x Gigabit WAN + 4x Gigabit LAN",
        "التقنيات": "OneMesh / Beamforming / WPA3",
        "الضمان": "24 شهر ضمان الوكيل"
      },
      price: 3299,
      old_price: 3850,
      stock: 42,
      rating: 4.6,
      review_count: 25,
      images: ["/images/products/router-wifi6.svg"],
      featured: 0,
      deal: 1,
      isNew: 1,
      warranty: 24,
    },
  ];

  const productIds: number[] = [];
  for (const p of productsSeed) {
    const res = insertProduct.run(
      p.name,
      p.slug,
      p.sku,
      p.brand,
      p.category_id,
      p.short,
      p.desc,
      JSON.stringify(p.specs),
      p.price,
      p.old_price,
      p.stock,
      p.rating,
      p.review_count,
      JSON.stringify(p.images),
      p.featured,
      p.deal,
      p.isNew,
      p.warranty
    );
    productIds.push(Number(res.lastInsertRowid));
  }

  // 4. Seed Reviews
  const insertReview = db.prepare(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, comment) VALUES (?, ?, ?, ?, ?)`
  );
  insertReview.run(
    productIds[0],
    Number(cust1Res.lastInsertRowid),
    "محمد علي",
    5,
    "لابتوب ممتاز جداً في الألعاب والمونتاج، التبريد هادئ والتوصيل وصلني في يومين فقط."
  );
  insertReview.run(
    productIds[0],
    Number(cust3Res.lastInsertRowid),
    "كريم طارق",
    5,
    "أفضل مواصفات مقابل سعر، كارت 4060 بيشغل كل الألعاب على أعلى إعدادات."
  );
  insertReview.run(
    productIds[4],
    Number(cust2Res.lastInsertRowid),
    "سارة محمود",
    5,
    "الآيفون أصلي بضمان الوكيل والتغليف ممتاز، والدفع عند الاستلام كان مريحًا."
  );
  insertReview.run(
    productIds[12],
    Number(cust1Res.lastInsertRowid),
    "محمد علي",
    5,
    "بلايستيشن 5 سليم وصل سليم وبضمان رسمي ومعاه ذراع إضافية من عروض المتجر."
  );

  // 5. Seed Banners
  const insertBanner = db.prepare(`
    INSERT INTO banners (title, subtitle, badge_text, cta_text, cta_link, image_url, bg_color, position, sort_order, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  insertBanner.run(
    "ميجا عروض الإلكترونيات — خصومات تصل إلى 30%",
    "على أحدث أجهزة اللابتوب والموبايلات وشاشات 4K مع الدفع عند الاستلام",
    "عروض حصرية لفترة محدودة",
    "تسوّق العروض الآن",
    "/products?deals=1",
    "/images/banners/hero-mega.svg",
    "#18181b",
    "HERO",
    1
  );
  insertBanner.run(
    "عالم الجيمنج الاحترافي بين يديك",
    "لابتوبات RTX 4060 وبلايستيشن 5 سليم وشاشات 180Hz بأفضل سعر في مصر",
    "وصل حديثًا",
    "استكشف قسم الجيمنج",
    "/category/gaming",
    "/images/banners/hero-gaming.svg",
    "#0f172a",
    "HERO",
    2
  );
  insertBanner.run(
    "أجهزة المنزل الذكية والتكييفات",
    "تكييفات انفرتر موفرة للطاقة وتركيب مجاني + استلام فوري من الفروع",
    "صيف وشتاء بأقل استهلاك",
    "تصفح الأجهزة المنزلية",
    "/category/home-appliances",
    "/images/banners/hero-appliances.svg",
    "#1e293b",
    "HERO",
    3
  );

  // Promo Grid Banners
  insertBanner.run(
    "عروض آبل الرسمية",
    "ماك بوك M3 وآيفون 16 برو ماكس بضمان الوكيل والدفع عند الاستلام",
    "0% فوائد",
    "تسوق Apple",
    "/products?brand=Apple",
    "/images/products/macbook.svg",
    "#111827",
    "PROMO_GRID",
    1
  );
  insertBanner.run(
    "شاشات QLED & 4K",
    "حول بيتك لسينما متكاملة بخصومات حتى 4,500 ج.م",
    "وفر أكثر",
    "عرض الشاشات",
    "/category/tv-audio",
    "/images/products/tv-qled.svg",
    "#7c2d12",
    "PROMO_GRID",
    2
  );

  // 6. Seed Sample Orders (for realistic Analytics & Customer Order History)
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, user_id, customer_name, customer_email, customer_phone,
      governorate, city, address, notes, shipping_method, pickup_branch,
      payment_method, payment_status, status, subtotal, shipping_fee,
      discount_amount, total, coupon_code, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, product_name, product_sku, product_image,
      unit_price, quantity, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const o1 = Number(
    insertOrder.run(
      "2T-2026-1001",
      Number(cust1Res.lastInsertRowid),
      "محمد علي حسن",
      "customer@2tech.eg",
      "01012345678",
      "القاهرة",
      "المعادي",
      "شارع 9، عمارة 42، الدور الثالث",
      "الاتصال قبل التوصيل بنصف ساعة",
      "HOME_DELIVERY",
      null,
      "VALU_MOCK",
      "PAID",
      "DELIVERED",
      54999,
      0,
      0,
      54999,
      null,
      "2026-11-18 14:20:00"
    ).lastInsertRowid
  );
  insertOrderItem.run(
    o1,
    productIds[0],
    productsSeed[0].name,
    productsSeed[0].sku,
    productsSeed[0].images[0],
    productsSeed[0].price,
    1,
    productsSeed[0].price
  );

  const o2 = Number(
    insertOrder.run(
      "2T-2026-1002",
      Number(cust2Res.lastInsertRowid),
      "سارة محمود إبراهيم",
      "sara.mahmoud@example.com",
      "01122334455",
      "الجيزة",
      "الشيخ زايد",
      "الحي الرابع، مجاورة 2، فيلا 14",
      null,
      "STORE_PICKUP",
      "فرع مول العرب - 6 أكتوبر",
      "CARD_MOCK",
      "PAID",
      "SHIPPED",
      71900,
      0,
      500,
      71400,
      "WELCOME500",
      "2026-11-24 11:05:00"
    ).lastInsertRowid
  );
  insertOrderItem.run(
    o2,
    productIds[4],
    productsSeed[4].name,
    productsSeed[4].sku,
    productsSeed[4].images[0],
    productsSeed[4].price,
    1,
    productsSeed[4].price
  );

  const o3 = Number(
    insertOrder.run(
      "2T-2026-1003",
      Number(cust3Res.lastInsertRowid),
      "كريم طارق الشريف",
      "karim.tarek@example.com",
      "01299887766",
      "الإسكندرية",
      "سموحة",
      "شارع فوزي معاذ، برج الصفوة",
      null,
      "HOME_DELIVERY",
      null,
      "COD",
      "PENDING",
      "PROCESSING",
      37498,
      0,
      0,
      37498,
      null,
      "2026-11-28 17:45:00"
    ).lastInsertRowid
  );
  insertOrderItem.run(
    o3,
    productIds[12],
    productsSeed[12].name,
    productsSeed[12].sku,
    productsSeed[12].images[0],
    productsSeed[12].price,
    1,
    productsSeed[12].price
  );
  insertOrderItem.run(
    o3,
    productIds[13],
    productsSeed[13].name,
    productsSeed[13].sku,
    productsSeed[13].images[0],
    productsSeed[13].price,
    1,
    productsSeed[13].price
  );

  const o4 = Number(
    insertOrder.run(
      "2T-2026-1004",
      Number(cust1Res.lastInsertRowid),
      "محمد علي حسن",
      "customer@2tech.eg",
      "01012345678",
      "القاهرة",
      "المعادي",
      "شارع 9، عمارة 42",
      null,
      "HOME_DELIVERY",
      null,
      "BANK_INSTALLMENT_MOCK",
      "PAID",
      "PENDING",
      11299,
      0,
      0,
      11299,
      null,
      "2026-11-30 09:30:00"
    ).lastInsertRowid
  );
  insertOrderItem.run(
    o4,
    productIds[16],
    productsSeed[16].name,
    productsSeed[16].sku,
    productsSeed[16].images[0],
    productsSeed[16].price,
    1,
    productsSeed[16].price
  );

  // 7. Seed Store Settings
  const insertSetting = db.prepare(`INSERT INTO store_settings (key, value) VALUES (?, ?)`);
  const settingsData: Record<string, string> = {
    store_name: "تو تك مصر | 2Tech Egypt",
    store_tagline: "وجهتك الأولى للإلكترونيات والأجهزة الذكية في مصر",
    hotline: "16420",
    support_email: "support@2tech.eg",
    shipping_fee: "95",
    free_shipping_threshold: "5000",
    payment_mode: "MOCK_SAFE",
    enable_cod: "true",
    enable_card: "false",
    enable_valu: "false",
    enable_bank_installment: "false",
    enable_home_delivery: "true",
    enable_store_pickup: "true",
    announcement_text:
      "شحن مجاني للطلبات فوق 5,000 ج.م • الدفع عند الاستلام عبر واتساب • استبدال واسترجاع خلال 14 يومًا",
    branches: JSON.stringify([
      "فرع سيتي ستارز - مدينة نصر",
      "فرع مول العرب - 6 أكتوبر",
      "فرع المعادي - شارع النصر",
      "فرع كايرو فيستيفال سيتي - التجمع الخامس",
      "فرع سان ستيفانو - الإسكندرية",
      "فرع المنصورة - شارع الجمهورية",
    ]),
  };

  for (const [k, v] of Object.entries(settingsData)) {
    insertSetting.run(k, v);
  }
}
