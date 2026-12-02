import type { StoreDb } from "./db";
import { hashPassword } from "./password";

export async function seedDatabase(db: StoreDb): Promise<void> {
  const insertUser = db.prepare(
    `INSERT INTO users (name, email, phone, password_hash, role, city, address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existingAdmin = await db
      .prepare(`SELECT id FROM users WHERE email = ? AND role = 'ADMIN'`)
      .get(adminEmail);
    if (!existingAdmin) {
      await insertUser.run(
        process.env.SEED_ADMIN_NAME?.trim() || "مدير المتجر",
        adminEmail,
        null,
        hashPassword(adminPassword),
        "ADMIN",
        null,
        null
      );
    }
  }

  const existingCategories = await db
    .prepare(`SELECT COUNT(*) AS cnt FROM categories`)
    .get() as { cnt: number };
  if (existingCategories.cnt > 0) return;

  // Seed the initial category catalog once; customer, order, and review data is never fabricated.
  const insertCat = db.prepare(
    `INSERT INTO categories (name, slug, parent_id, description, image_url, icon, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
  );

  const cLaptops = Number(
    (await await insertCat.run(
      "كمبيوتر ولابتوب",
      "computers-laptops",
      null,
      "أحدث أجهزة اللابتوب للدراسة والعمل والألعاب والشاشات والطابعات",
      "/images/categories/laptops.svg",
      "Laptop",
      1
    )).lastInsertRowid
  );
  const cMobile = Number(
    (await await insertCat.run(
      "موبايل وتابلت",
      "mobile-tablet",
      null,
      "هواتف ذكية وأجهزة تابلت وساعات ذكية للاستخدام اليومي",
      "/images/categories/mobiles.svg",
      "Smartphone",
      2
    )).lastInsertRowid
  );
  const cTv = Number(
    (await await insertCat.run(
      "تليفزيونات وصوتيات",
      "tv-audio",
      null,
      "شاشات سمارت 4K وQLED وأنظمة الصوت المنزلية",
      "/images/categories/tv.svg",
      "Tv",
      3
    )).lastInsertRowid
  );
  const cAppliances = Number(
    (await await insertCat.run(
      "أجهزة منزلية وتكييفات",
      "home-appliances",
      null,
      "تكييفات انفرتر وثلاجات وغسالات وأجهزة المطبخ الحديثة",
      "/images/categories/appliances.svg",
      "Wind",
      4
    )).lastInsertRowid
  );
  const cGaming = Number(
    (await await insertCat.run(
      "ألعاب الفيديو والجيمنج",
      "gaming",
      null,
      "منصات بلايستيشن وإكسسوارات الجيمنج الاحترافية",
      "/images/categories/gaming.svg",
      "Gamepad2",
      5
    )).lastInsertRowid
  );
  const cNetwork = Number(
    (await await insertCat.run(
      "شبكات وملحقات",
      "networking-accessories",
      null,
      "راوترات Wi-Fi 6، هاردات خارجية، ماوس وكيبورد، وشواحن أصلية",
      "/images/categories/accessories.svg",
      "Wifi",
      6
    )).lastInsertRowid
  );

  // Subcategories
  const subGamingLap = Number(
    (await await insertCat.run("لابتوب جيمينج", "gaming-laptops", cLaptops, "أجهزة لابتوب بكروت شاشة RTX للألعاب والتصميم", "/images/products/laptop-gaming.svg", "Cpu", 1)).lastInsertRowid
  );
  const subWorkLap = Number(
    (await await insertCat.run("لابتوب للأعمال والدراسة", "business-laptops", cLaptops, "أداء مستقر وخفيف الوزن للطلاب والشركات", "/images/products/laptop-business.svg", "Briefcase", 2)).lastInsertRowid
  );
  const subMac = Number(
    (await await insertCat.run("ماك بوك", "macbook", cLaptops, "أجهزة Apple MacBook Air و MacBook Pro بمعالجات M", "/images/products/macbook.svg", "Laptop", 3)).lastInsertRowid
  );
  const subMonitors = Number(
    (await await insertCat.run("شاشات وطابعات", "monitors-printers", cLaptops, "شاشات جيمينج ومكتبية وطابعات ليزر وألوان", "/images/products/monitor.svg", "Monitor", 4)).lastInsertRowid
  );
  const subPhones = Number(
    (await await insertCat.run("موبايلات", "smartphones", cMobile, "أحدث موبايلات أبل وسامسونج وشاومي وهونر", "/images/products/phone-flagship.svg", "Smartphone", 1)).lastInsertRowid
  );
  const subTablets = Number(
    (await await insertCat.run("تابلت", "tablets", cMobile, "أجهزة iPad وتابلت أندرويد للعمل والدراسة", "/images/products/tablet.svg", "Tablet", 2)).lastInsertRowid
  );
  const subWearables = Number(
    (await await insertCat.run("ساعات ذكية وسماعات", "wearables-audio", cMobile, "ساعات ذكية وسماعات لاسلكية عازلة للضوضاء", "/images/products/headset.svg", "Headphones", 3)).lastInsertRowid
  );
  const subSmartTv = Number(
    (await await insertCat.run("شاشات سمارت 4K", "smart-tvs", cTv, "شاشات QLED وOLED و4K UHD بأحجام متنوعة", "/images/products/tv-qled.svg", "Tv", 1)).lastInsertRowid
  );
  const subSound = Number(
    (await await insertCat.run("ساوند بار وصوتيات", "soundbars", cTv, "مكبرات صوت ومسارح منزلية", "/images/products/soundbar.svg", "Speaker", 2)).lastInsertRowid
  );
  const subAC = Number(
    (await await insertCat.run("تكييفات انفرتر", "air-conditioners", cAppliances, "تكييفات موفرة للطاقة بتبريد فائق السرعة", "/images/products/ac-inverter.svg", "Wind", 1)).lastInsertRowid
  );
  const subKitchen = Number(
    (await await insertCat.run("أجهزة مطبخ وقهوة", "kitchen-coffee", cAppliances, "ماكينات قهوة وإير فراير وأجهزة مطبخ ذكية", "/images/products/coffee-maker.svg", "Coffee", 2)).lastInsertRowid
  );
  const subConsoles = Number(
    (await await insertCat.run("منصات ألعاب", "consoles", cGaming, "PlayStation 5 وأذرع التحكم والألعاب", "/images/products/console-ps5.svg", "Gamepad2", 1)).lastInsertRowid
  );
  const subGamingGear = Number(
    (await await insertCat.run("إكسسوارات جيمنج", "gaming-gear", cGaming, "كيبورد ميكانيكال وماوس احترافي وسماعات محيطية", "/images/products/gaming-gear.svg", "Keyboard", 2)).lastInsertRowid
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
    images: string[];
    featured: number;
  }> = [
    {
      name: "لابتوب لينوفو LOQ 15IRX9 جيمنج - Intel Core i7-13650HX - RTX 4060 8GB",
      slug: "lenovo-loq-15irx9-i7-rtx4060",
      sku: "MD-LAP-LOQ15",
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
      },
      price: 54999,
      images: ["/images/products/real/lenovo-loq-15irx9.jpg"],
      featured: 1,
    },
    {
      name: "أبل ماك بوك إير 13 بوصة - شريحة Apple M3 - 256GB SSD - رمادي فلكي",
      slug: "apple-macbook-air-13-m3-256gb",
      sku: "MD-MAC-AIRM3",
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
      },
      price: 59900,
      images: ["/images/products/real/macbook-air-m3.jpg"],
      featured: 1,
    },
    {
      name: "لابتوب اتش بي Victus 16 - Ryzen 7 7840HS - RTX 4050 - شاشة 144Hz",
      slug: "hp-victus-16-ryzen7-rtx4050",
      sku: "MD-LAP-VIC16",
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
      },
      price: 46500,
      images: ["/images/products/real/hp-victus-16.jpg"],
      featured: 0,
    },
    {
      name: "لابتوب ديل Inspiron 15 3530 - Core i5-1335U - 8GB - 512GB SSD",
      slug: "dell-inspiron-15-3530-i5",
      sku: "MD-LAP-DEL3530",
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
      },
      price: 23499,
      images: ["/images/products/real/dell-inspiron-15-3530-angle.png", "/images/products/real/dell-inspiron-15-3530-top.jpg"],
      featured: 1,
    },
    {
      name: "آيفون 16 برو ماكس 256 جيجابايت - تيتانيوم صحراوي - 5G",
      slug: "iphone-16-pro-max-256gb-desert",
      sku: "MD-MOB-IP16PM",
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
      },
      price: 71900,
      images: ["/images/products/real/iphone-16-pro-max.png"],
      featured: 1,
    },
    {
      name: "سامسونج جالاكسي S24 ألترا 5G - 256 جيجابايت - 12 جيجا رام",
      slug: "samsung-galaxy-s24-ultra-256gb",
      sku: "MD-MOB-S24U",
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
      },
      price: 53999,
      images: ["/images/products/real/samsung-s24-ultra.png"],
      featured: 1,
    },
    {
      name: "شاومي ريدمي نوت 13 برو 5G - 256 جيجابايت - 8 جيجا رام",
      slug: "xiaomi-redmi-note-13-pro-5g",
      sku: "MD-MOB-RN13P",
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
      },
      price: 16499,
      images: ["/images/products/real/xiaomi-redmi-note-13-pro.jpg"],
      featured: 0,
    },
    {
      name: "أبل آيباد إير 11 بوصة M2 - 128 جيجابايت Wi-Fi - أزرق",
      slug: "apple-ipad-air-11-m2-128gb",
      sku: "MD-TAB-IPADM2",
      brand: "Apple",
      category_id: subTablets,
      short: "شريحة Apple M2 القوية، دعم Apple Pencil Pro، شاشة Liquid Retina",
      desc: "جهاز لوحي خفيف الوزن ومثالي للرسم، الملاحظات، التصميم، ومشاهدة المحتوى بجودة عالية.",
      specs: {
        "الشاشة": "11 بوصة Liquid Retina",
        "المعالج": "Apple M2",
        "التخزين": "128GB",
        "الاتصال": "Wi-Fi 6E + USB-C",
      },
      price: 31500,
      images: ["/images/products/real/ipad-air-m2-blue.jpg"],
      featured: 1,
    },
    {
      name: "سماعة سوني WH-1000XM5 لاسلكية عازلة للضوضاء - أسود",
      slug: "sony-wh-1000xm5-anc-black",
      sku: "MD-AUD-XM5",
      brand: "Sony",
      category_id: subWearables,
      short: "أفضل عزل ضوضاء احترافي، بطارية 30 ساعة، صوت Hi-Res",
      desc: "استمتع بعزل ضوضاء رائد في فئته بفضل 8 ميكروفونات ومعالجين مخصصين، مع راحة فائقة للعمل والسفر.",
      specs: {
        "العزل": "Active Noise Cancellation متقدم بـ 8 ميكروفونات",
        "البطارية": "حتى 30 ساعة مع شحن سريع",
        "الاتصال": "Bluetooth 5.2 Multipoint",
        "الميكروفون": "عزل صوتي للمكالمات بتقنية AI",
      },
      price: 17999,
      images: ["/images/products/real/sony-wh1000xm5.jpg"],
      featured: 1,
    },
    {
      name: "شاشة سامسونج سمارت 55 بوصة QLED 4K - موديل Q60D",
      slug: "samsung-55-qled-4k-q60d",
      sku: "MD-TV-SAM55Q",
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
      },
      price: 28999,
      images: ["/images/products/real/samsung-q60d-55.jpg"],
      featured: 1,
    },
    {
      name: "شاشة إل جي 65 بوصة 4K UHD سمارت WebOS - ريموت ماجيك",
      slug: "lg-65-4k-uhd-smart-webos",
      sku: "MD-TV-LG65U",
      brand: "LG",
      category_id: subSmartTv,
      short: "معالج α5 AI 4K Gen7، دعم HDR10 Pro، ريموت ماجيك بالتحكم الصوتي",
      desc: "تجربة سينمائية متكاملة لغرفة المعيشة بقياس 65 بوصة وصوت AI Sound Pro المحيطي.",
      specs: {
        "المقاس": "65 بوصة LED 4K",
        "المعالج": "α5 AI Processor 4K Gen7",
        "النظام": "webOS Smart TV",
        "الملحقات": "Magic Remote مرفق",
      },
      price: 31499,
      images: ["/images/products/real/lg-65-inch-uhd.jpg"],
      featured: 0,
    },
    {
      name: "ساوند بار JBL Bar 500 بقوة 590 واط - Dolby Atmos لاسلكي",
      slug: "jbl-bar-500-dolby-atmos-590w",
      sku: "MD-AUD-JBL500",
      brand: "JBL",
      category_id: subSound,
      short: "صب ووفر لاسلكي 10 بوصة، تقنية MultiBeam وDolby Atmos",
      desc: "صوت محيطي حقيقي للأفلام والمباريات مع باس عميق وقوة إجمالية 590 واط.",
      specs: {
        "القوة": "590 واط",
        "التقنية": "Dolby Atmos & MultiBeam",
        "الصب ووفر": "10 بوصة لاسلكي",
        "التوصيل": "HDMI eARC / Wi-Fi / AirPlay / Bluetooth",
      },
      price: 21500,
      images: ["/images/products/real/jbl-bar-500.png"],
      featured: 0,
    },
    {
      name: "سوني بلايستيشن 5 سليم (PS5 Slim) نسخة الأقراص 1TB + ذراع DualSense",
      slug: "sony-playstation-5-slim-disc-1tb",
      sku: "MD-GAM-PS5SLIM",
      brand: "Sony",
      category_id: subConsoles,
      short: "مساحة 1 تيرابايت SSD ودعم عرض بدقة تصل إلى 4K",
      desc: "أحدث إصدار نحيف من PlayStation 5 بمحرك أقراص قابل للفصل وسرعة تحميل فائقة وتقنية Ray Tracing وذراع DualSense التفاعلي.",
      specs: {
        "السعة": "1TB Custom NVMe SSD",
        "الأداء": "حتى 4K 120Hz / 8K Output",
        "الإصدار": "Slim Disc Edition",
        "المحتويات": "جهاز PS5 Slim + ذراع DualSense + كابل HDMI 2.1",
      },
      price: 31999,
      images: ["/images/products/real/ps5-slim-disc.jpg"],
      featured: 1,
    },
    {
      name: "باندل جيمنج لوجيتك G Pro X كيبورد ميكانيكال + ماوس G502 Hero",
      slug: "logitech-gaming-bundle-keyboard-mouse",
      sku: "MD-GAM-LOGIPRO",
      brand: "Logitech",
      category_id: subGamingGear,
      short: "إضاءة LIGHTSYNC RGB، مستشعر 25K DPI، مفاتيح GX الميكانيكية",
      desc: "طقم احترافي للاعبي الرياضات الإلكترونية يجمع بين الدقة القصوى وسرعة الاستجابة.",
      specs: {
        "الماوس": "Logitech G502 Hero (25,600 DPI)",
        "الكيبورد": "ميكانيكال بإضاءة RGB كاملة",
        "التوصيل": "USB سلكي فائق السرعة 1ms",
      },
      price: 5499,
      images: ["/images/products/real/logitech-gaming-bundle.png", "/images/products/real/logitech-pro-x-keyboard.jpg", "/images/products/real/logitech-g502-hero.png"],
      featured: 0,
    },
    {
      name: "شاشة جيمنج MSI G274F - 27 بوصة FHD IPS - 180Hz - 1ms",
      slug: "msi-g274f-27-gaming-monitor-180hz",
      sku: "MD-MON-MSIG27",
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
      },
      price: 9499,
      images: ["/images/products/real/msi-g274f.webp"],
      featured: 1,
    },
    {
      name: "تكييف كاريير اوبتيماكس انفرتر 1.5 حصان بارد ساخن",
      slug: "carrier-optimax-inverter-1-5hp",
      sku: "MD-AC-CAR15",
      brand: "Carrier",
      category_id: subAC,
      short: "موفر للكهرباء حتى 50%، تشغيل صامت، فلتر تنقية الهواء بلازما",
      desc: "تكييف هواء بتقنية الانفرتر مع أوضاع تبريد وتدفئة. راجع ملصق الطاقة ومتطلبات التركيب وتوافق الكهرباء قبل الشراء.",
      specs: {
        "القدرة": "1.5 حصان (12000 BTU)",
        "النوع": "بارد / ساخن - انفرتر",
        "توفير الطاقة": "كفاءة طاقة A+++",
        "الفريون": "R410A صديق للبيئة",
      },
      price: 26900,
      images: ["/images/products/real/carrier-optimax.jpg"],
      featured: 1,
    },
    {
      name: "ماكينة قهوة إسبريسو ديلونجي ديديكا EC685 - ستانلس ستيل",
      slug: "delonghi-dedica-ec685-espresso",
      sku: "MD-KIT-DL685",
      brand: "DeLonghi",
      category_id: subKitchen,
      short: "ضغط 15 بار، عصا تبخير للكابتشينو، تصميم نحيف 15 سم",
      desc: "حضّر الإسبريسو والكابتشينو الاحترافي في منزلك خلال ثوانٍ بفضل نظام التسخين السريع Thermoblock.",
      specs: {
        "الضغط": "15 بار احترافي",
        "القوة": "1300 واط",
        "الخزان": "1.1 لتر قابل للإزالة",
        "الهيكل": "ستانلس ستيل مقاوم للصدأ",
      },
      price: 11299,
      images: ["/images/products/real/delonghi-ec685.png"],
      featured: 1,
    },
    {
      name: "راوتر تي بي لينك Archer AX53 ثنائي النطاق Wi-Fi 6 - سرعة AX3000",
      slug: "tplink-archer-ax53-wifi6-ax3000",
      sku: "MD-NET-AX53",
      brand: "TP-Link",
      category_id: cNetwork,
      short: "تغطية قوية بـ 4 هوائيات، سرعة تصل إلى 3000Mbps، دعم Mesh",
      desc: "مثالي للألعاب بدون تقطيع وبث الفيديو 4K في جميع أنحاء المنزل مع تقنية OFDMA وحماية HomeShield.",
      specs: {
        "المعيار": "Wi-Fi 6 (802.11ax) AX3000",
        "السرعة": "2402Mbps (5GHz) + 574Mbps (2.4GHz)",
        "المنافذ": "1x Gigabit WAN + 4x Gigabit LAN",
        "التقنيات": "OneMesh / Beamforming / WPA3",
      },
      price: 3299,
      images: ["/images/products/real/tplink-archer-ax53.jpg"],
      featured: 0,
    },
  ];

  for (const p of productsSeed) {
    await insertProduct.run(
      p.name,
      p.slug,
      p.sku,
      p.brand,
      p.category_id,
      p.short,
      p.desc,
      JSON.stringify(p.specs),
      p.price,
      null,
      12,
      0,
      0,
      JSON.stringify(p.images),
      p.featured,
      0,
      0,
      0
    );
  }

  // Seed Banners
  const insertBanner = db.prepare(`
    INSERT INTO banners (title, subtitle, badge_text, cta_text, cta_link, image_url, bg_color, position, sort_order, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  await insertBanner.run(
    "اكتشف عالم الأجهزة والتقنية",
    "تصفّح أجهزة الحوسبة والهواتف والصوتيات والأجهزة المنزلية",
    "كتالوج المنتجات",
    "تصفّح المنتجات",
    "/products",
    "/images/banners/hero-mega.svg",
    "#18181b",
    "HERO",
    1
  );
  await insertBanner.run(
    "جهّز مساحة الألعاب والعمل",
    "أجهزة كمبيوتر وملحقات وشاشات للاستخدام المنزلي والمكتبي",
    "أجهزة وملحقات",
    "تصفّح القسم",
    "/category/gaming",
    "/images/banners/hero-gaming.svg",
    "#123c3b",
    "HERO",
    2
  );
  await insertBanner.run(
    "حلول تقنية للمنزل",
    "تصفّح أجهزة المطبخ والشاشات والمنتجات المنزلية المتاحة",
    "للمنزل",
    "تصفّح القسم",
    "/category/home-appliances",
    "/images/banners/hero-appliances.svg",
    "#1e293b",
    "HERO",
    3
  );

  // Promo Grid Banners
  await insertBanner.run(
    "أجهزة Apple",
    "تصفّح أجهزة Apple ومواصفاتها المتاحة في الكتالوج",
    "تعرّف على المنتجات",
    "تصفّح Apple",
    "/products?brand=Apple",
    "/images/products/macbook.svg",
    "#111827",
    "PROMO_GRID",
    1
  );
  await insertBanner.run(
    "الشاشات والصوتيات",
    "قارن بين الشاشات وأنظمة الصوت حسب المواصفات المعروضة",
    "تصفّح الفئة",
    "عرض المنتجات",
    "/category/tv-audio",
    "/images/products/tv-qled.svg",
    "#7c2d12",
    "PROMO_GRID",
    2
  );

  // Seed Store Settings
  const insertSetting = db.prepare(`INSERT INTO store_settings (key, value) VALUES (?, ?)`);
  const settingsData: Record<string, string> = {
    store_name: "مدار للإلكترونيات | MADAR ELECTRONICS",
    store_tagline: "أجهزة وتقنيات لكل يوم",
    hotline: "",
    support_email: "",
    shipping_fee: "95",
    free_shipping_threshold: "5000",
    payment_mode: "MOCK_SAFE",
    enable_cod: "true",
    enable_card: "false",
    enable_valu: "false",
    enable_bank_installment: "false",
    enable_home_delivery: "true",
    enable_store_pickup: "false",
    announcement_text: "تصفّح المنتجات وتحقق من السعر والتوفر قبل إرسال طلبك",
    branches: JSON.stringify([]),
  };

  for (const [k, v] of Object.entries(settingsData)) {
    await insertSetting.run(k, v);
  }
}



