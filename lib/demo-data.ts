import type { StoreDb } from "./db";

export async function seedDemoData(db: StoreDb): Promise<void> {
  const marker = await db.prepare("SELECT value FROM store_settings WHERE key = 'demo_data_seeded'").get() as { value: string } | undefined;
  if (marker?.value === "true") return;
  const productBySlug = new Map<string, { id: number; name: string; sku: string; price: number; image: string | null }>();
  const getProduct = db.prepare("SELECT id, name, sku, price, images_json FROM products WHERE slug = ?");
  const slugs = [
    "lenovo-loq-15irx9-i7-rtx4060",
    "dell-inspiron-15-3530-i5",
    "iphone-16-pro-max-256gb-desert",
    "samsung-galaxy-s24-ultra-256gb",
    "sony-playstation-5-slim-disc-1tb",
    "sony-wh-1000xm5-anc-black",
    "apple-macbook-air-13-m3-256gb",
    "carrier-optimax-inverter-1-5hp"
  ];
  for (const slug of slugs) {
    const row = await getProduct.get(slug) as { id: number; name: string; sku: string; price: number; images_json: string } | undefined;
    if (row) productBySlug.set(slug, { id: row.id, name: row.name, sku: row.sku, price: row.price, image: (JSON.parse(row.images_json) as string[])[0] ?? null });
  }
  if (productBySlug.size < 5) return;

  await db.exec("BEGIN IMMEDIATE");
  try {
    const insertUser = db.prepare(`INSERT INTO users (name,email,phone,password_hash,role,city,address)
      VALUES (?,?,?,?, 'CUSTOMER',?,?)`);
    const customers = [
      ["سارة محمود","sara.mahmoud@example.test","01000001001","المنصورة","حي الجامعة"],
      ["كريم طارق","karim.tarek@example.test","01000001002","القاهرة","مدينة نصر"],
      ["مريم أحمد","mariam.ahmed@example.test","01000001003","طنطا","شارع البحر"],
      ["يوسف إبراهيم","youssef.ibrahim@example.test","01000001004","الإسكندرية","سموحة"]
    ];
    const userIds = new Map<string, number>();
    for (const customer of customers) {
      const found = await db.prepare("SELECT id FROM users WHERE email = ?").get(customer[1]) as { id: number } | undefined;
      const id = found?.id ?? Number((await await insertUser.run(customer[0],customer[1],customer[2],"DEMO_ONLY_NOT_LOGIN",customer[3],customer[4])).lastInsertRowid);
      userIds.set(customer[1], id);
    }

    const orders: Array<{ no: string; email: string; name: string; phone: string; gov: string; city: string; address: string; status: string; payment: string; method: string; items: Array<[string, number]> }> = [
      { no:"MD-DEMO-2601-1001", email:"sara.mahmoud@example.test", name:"سارة محمود", phone:"01000001001", gov:"الدقهلية", city:"المنصورة", address:"حي الجامعة - عنوان تجريبي", status:"DELIVERED", payment:"PAID", method:"COD", items:[["dell-inspiron-15-3530-i5",1]] },
      { no:"MD-DEMO-2601-1002", email:"karim.tarek@example.test", name:"كريم طارق", phone:"01000001002", gov:"القاهرة", city:"مدينة نصر", address:"شارع عباس العقاد - عنوان تجريبي", status:"SHIPPED", payment:"PENDING", method:"COD", items:[["sony-playstation-5-slim-disc-1tb",1],["sony-wh-1000xm5-anc-black",1]] },
      { no:"MD-DEMO-2601-1003", email:"mariam.ahmed@example.test", name:"مريم أحمد", phone:"01000001003", gov:"الغربية", city:"طنطا", address:"شارع البحر - عنوان تجريبي", status:"PROCESSING", payment:"PENDING", method:"COD", items:[["iphone-16-pro-max-256gb-desert",1]] },
      { no:"MD-DEMO-2601-1004", email:"youssef.ibrahim@example.test", name:"يوسف إبراهيم", phone:"01000001004", gov:"الإسكندرية", city:"سموحة", address:"سموحة - عنوان تجريبي", status:"CONFIRMED", payment:"PENDING", method:"COD", items:[["lenovo-loq-15irx9-i7-rtx4060",1]] },
      { no:"MD-DEMO-2601-1005", email:"sara.mahmoud@example.test", name:"سارة محمود", phone:"01000001001", gov:"الدقهلية", city:"المنصورة", address:"حي الجامعة - عنوان تجريبي", status:"PENDING", payment:"PENDING", method:"COD", items:[["samsung-galaxy-s24-ultra-256gb",1]] },
      { no:"MD-DEMO-2601-1006", email:"karim.tarek@example.test", name:"كريم طارق", phone:"01000001002", gov:"القاهرة", city:"مدينة نصر", address:"مدينة نصر - عنوان تجريبي", status:"CANCELLED", payment:"FAILED", method:"COD", items:[["apple-macbook-air-13-m3-256gb",1]] }
    ];
    const insertOrder = db.prepare(`INSERT INTO orders
      (order_number,user_id,customer_name,customer_email,customer_phone,governorate,city,address,notes,shipping_method,pickup_branch,payment_method,payment_status,status,subtotal,shipping_fee,discount_amount,total,coupon_code,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,'HOME_DELIVERY',NULL,?,?,?, ?,95,0,?,NULL,datetime('now','-' || ? || ' days'),datetime('now'))`);
    const insertItem = db.prepare(`INSERT INTO order_items
      (order_id,product_id,product_name,product_sku,product_image,unit_price,quantity,line_total)
      VALUES (?,?,?,?,?,?,?,?)`);
    for (let i=0;i<orders.length;i++) {
      const o=orders[i];
      if (await db.prepare("SELECT id FROM orders WHERE order_number = ?").get(o.no)) continue;
      const lines=o.items.map(([slug,qty])=>({p:productBySlug.get(slug),qty})).filter(x=>x.p);
      const subtotal=lines.reduce((sum,x)=>sum+x.p!.price*x.qty,0);
      const orderId=Number((await await insertOrder.run(o.no,userIds.get(o.email) ?? null,o.name,o.email,o.phone,o.gov,o.city,o.address,"بيانات تجريبية للعرض فقط","COD",o.payment,o.status,subtotal,subtotal+95,i+1)).lastInsertRowid);
      for (const line of lines) await insertItem.run(orderId,line.p!.id,line.p!.name,line.p!.sku,line.p!.image,line.p!.price,line.qty,line.p!.price*line.qty);
    }

    const reviews: Array<[string, string, number, string]> = [
      ["dell-inspiron-15-3530-i5","سارة محمود",5,"جهاز مناسب جدًا للشغل والدراسة، والتصفح سريع."],
      ["lenovo-loq-15irx9-i7-rtx4060","يوسف إبراهيم",5,"أداء ممتاز في الألعاب والبرامج الثقيلة."],
      ["lenovo-loq-15irx9-i7-rtx4060","كريم طارق",4,"الجهاز قوي والشاشة سلسة جدًا."],
      ["iphone-16-pro-max-256gb-desert","مريم أحمد",5,"الكاميرا والشاشة ممتازين والتجربة سلسة."],
      ["samsung-galaxy-s24-ultra-256gb","سارة محمود",5,"الشاشة والقلم من أفضل المميزات."],
      ["sony-playstation-5-slim-disc-1tb","كريم طارق",5,"الجهاز سريع وتجربة اللعب ممتازة."],
      ["sony-wh-1000xm5-anc-black","كريم طارق",4,"عزل الضوضاء مميز ومريحة في الاستخدام."],
      ["apple-macbook-air-13-m3-256gb","يوسف إبراهيم",5,"خفيف جدًا والبطارية ممتازة."]
    ];
    const addReview=db.prepare("INSERT INTO reviews (product_id,user_id,author_name,rating,comment) VALUES (?,?,?,?,?)");
    for(const [slug,author,rating,comment] of reviews){
      const p=productBySlug.get(slug);
      if(!p) continue;
      const exists=await db.prepare("SELECT id FROM reviews WHERE product_id=? AND author_name=? AND comment=?").get(p.id,author,comment);
      if(!exists) await addReview.run(p.id,null,author,rating,comment+" (تقييم تجريبي)");
    }
    await db.exec(`UPDATE products SET
      rating=COALESCE((SELECT ROUND(AVG(rating),1) FROM reviews WHERE reviews.product_id=products.id),0),
      review_count=(SELECT COUNT(*) FROM reviews WHERE reviews.product_id=products.id)`);

    await db.prepare("UPDATE banners SET image_url=?, title=?, subtitle=?, badge_text=?, cta_text=?, cta_link=?, bg_color=? WHERE position='HERO' AND sort_order=1")
      .run("/images/products/real/iphone-16-pro-max.png","اختيارات مدار التقنية","أجهزة مختارة للمنزل والعمل والترفيه","تشكيلة المتجر","تصفّح المنتجات","/products","#f1f5f9");
    await db.prepare("UPDATE banners SET image_url=?, title=?, subtitle=?, badge_text=?, cta_text=?, cta_link=?, bg_color=? WHERE position='HERO' AND sort_order=2")
      .run("/images/products/real/lenovo-loq-15irx9.jpg","جهّز مساحة الألعاب والعمل","لابتوبات وأجهزة وملحقات لتجربة أفضل","عالم الجيمنج","اكتشف الأجهزة","/category/gaming","#eef2ff");
    await db.prepare("UPDATE banners SET image_url=?, title=?, subtitle=?, badge_text=?, cta_text=?, cta_link=?, bg_color=? WHERE position='HERO' AND sort_order=3")
      .run("/images/products/real/carrier-optimax.jpg","راحة بيتك تبدأ من هنا","أجهزة منزلية وتقنيات تناسب احتياجاتك","للمنزل","تصفّح الأجهزة","/category/home-appliances","#f0fdfa");
    await db.prepare("UPDATE banners SET image_url=? WHERE position='PROMO_GRID' AND sort_order=1").run("/images/products/real/macbook-air-m3.jpg");
    await db.prepare("UPDATE banners SET image_url=? WHERE position='PROMO_GRID' AND sort_order=2").run("/images/products/real/samsung-q60d-55.jpg");

    await db.prepare("INSERT INTO store_settings (key,value) VALUES ('demo_data_seeded','true')").run();
    await db.exec("COMMIT");
  } catch(error) {
    await db.exec("ROLLBACK");
    throw error;
  }
}




