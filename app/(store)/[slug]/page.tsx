import { notFound } from "next/navigation";
import Link from "next/link";
import ContactForm from "@/components/contact/ContactForm";
import { getStoreSettings } from "@/lib/store-queries";

const INFORMATION_PAGES: Record<string, { title: string; intro: string; sections: Array<{ title: string; text: string }> }> = {
  about: {
    title: "من نحن",
    intro: "متجر إلكتروني لعرض وطلب الإلكترونيات والأجهزة الذكية في مصر.",
    sections: [
      { title: "المنتجات", text: "تعرّف على المنتجات المتاحة ومواصفاتها وأسعارها من صفحات الفئات وتفاصيل المنتج." },
      { title: "خدمة الطلب", text: "يمكنك إرسال طلب شراء نقدًا عند الاستلام، ثم تأكيد تفاصيله مع المتجر عبر واتساب." },
    ],
  },
  faq: {
    title: "الأسئلة الشائعة",
    intro: "إجابات حول تدفقات المتجر المهيأة في هذه النسخة.",
    sections: [
      { title: "ما طريقة الدفع المتاحة؟", text: "الدفع عند الاستلام هو الطريقة المدعومة عند إرسال الطلب حاليًا." },
      { title: "كيف أطلب منتجًا؟", text: "أضف المنتجات إلى السلة، أكمل بيانات الاستلام، ثم أرسل الطلب عبر واتساب لتأكيده." },
      { title: "كيف أستخدم كود الخصم؟", text: "أدخل الكود في ملخص الطلب واضغط تطبيق للتحقق من صلاحيته قبل الإرسال." },
      { title: "هل يمكن الاستلام من فرع؟", text: "يمكن اختيار الاستلام من فرع إذا كان الخيار متاحًا، وتظهر الفروع المهيأة في قائمة الاختيار." },
    ],
  },
  "return-policy": {
    title: "سياسة الاسترجاع",
    intro: "تفاصيل المدة والشروط لم تُضبط في النظام الحالي، لذلك لا نعرض وعدًا غير موثق.",
    sections: [
      { title: "قبل إرسال الطلب", text: "للتأكد من أهلية المنتج للاستبدال أو الاسترجاع ومدته، تواصل مع المتجر قبل تأكيد الطلب." },
      { title: "التواصل", text: "استخدم نموذج التواصل لإرسال استفسار يذكر رقم الطلب والمنتج إن كان الطلب قد سُجل." },
    ],
  },
  privacy: {
    title: "سياسة الخصوصية",
    intro: "توضح هذه الصفحة البيانات التي تستخدمها وظائف النسخة الحالية من المتجر.",
    sections: [
      { title: "بيانات الطلب", text: "تُرسل بيانات الاسم والتواصل والعنوان وطريقة الاستلام إلى واجهة تسجيل الطلب لحفظ الطلب وتفاصيله." },
      { title: "الحساب والرسائل", text: "تُحفظ بيانات الحساب ورسائل نموذج التواصل في قاعدة بيانات المتجر المحلية." },
      { title: "واتساب", text: "عند متابعة الطلب، تُفتح خدمة واتساب الخارجية برسالة تتضمن تفاصيل الطلب التي أدخلتها." },
    ],
  },
  terms: {
    title: "الشروط والأحكام",
    intro: "المعلومات التالية تصف طريقة عمل الطلب في النسخة الحالية.",
    sections: [
      { title: "إرسال الطلب", text: "عند الإرسال، يتحقق النظام من توفر المنتجات والأسعار ويسجل الطلب؛ ثم ينتقل المستخدم إلى واتساب لمراجعة التفاصيل وتأكيدها." },
      { title: "الدفع", text: "الطلبات المسجلة من واجهة المتجر تستخدم الدفع عند الاستلام. خيارات البطاقة والتقسيط المعروضة إداريًا تجريبية وليست بوابة دفع." },
      { title: "التوفر والسعر", text: "يعتمد تسجيل الطلب على السعر والمخزون الحاليين في قاعدة بيانات المتجر عند الإرسال." },
    ],
  },
};

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const DEMO_INFORMATION_PAGES: typeof INFORMATION_PAGES = {
  about: {
    title: "عن نسخة العرض",
    intro: "مدار للإلكترونيات نموذج متجر تجريبي لاستعراض تجربة التسوق والواجهة ولوحة الإدارة.",
    sections: [
      { title: "الكتالوج", text: "المنتجات والصور والأسعار المعروضة بيانات توضيحية لا تمثل عروض بيع فعلية." },
      { title: "تجربة الطلب", text: "يمكنك إضافة المنتجات إلى السلة وتجربة خطوات إتمام الطلب. النتيجة محاكاة فقط ولا تنشئ طلبًا حقيقيًا." },
    ],
  },
  faq: {
    title: "الأسئلة الشائعة",
    intro: "معلومات مهمة حول حدود تجربة المتجر التجريبية.",
    sections: [
      { title: "هل يمكنني الشراء؟", text: "لا. هذه نسخة عرض للبورتفوليو وليست متجرًا يستقبل مشتريات فعلية." },
      { title: "كيف أجرب الطلب؟", text: "أضف منتجًا إلى السلة وانتقل إلى إتمام الطلب. سيحسب الموقع الإجمالي ويعرض نتيجة محاكاة فقط." },
      { title: "هل يوجد دفع أو توصيل؟", text: "لا توجد مدفوعات أو عمليات توصيل فعلية في هذه النسخة." },
      { title: "هل تُرسل بياناتي إلى واتساب؟", text: "لا. لا يتم إرسال بياناتك إلى واتساب أو أي جهة خارجية، ولا تُحفظ بيانات checkout." },
    ],
  },
  "return-policy": {
    title: "سياسة الاسترجاع",
    intro: "هذه نسخة عرض فقط ولا تنفذ عمليات شراء أو توصيل فعلية.",
    sections: [
      { title: "الطلبات", text: "رقم الطلب الذي يظهر بعد إتمام الخطوات رقم محاكاة وليس طلب شراء مسجلًا." },
      { title: "الاسترجاع", text: "لا توجد معاملات مالية أو منتجات تم شراؤها من خلال هذه النسخة." },
    ],
  },
  privacy: {
    title: "سياسة الخصوصية",
    intro: "تم إعداد هذه النسخة للعرض التجريبي مع تجنب جمع بيانات الزوار.",
    sections: [
      { title: "تجربة checkout", text: "استخدم الموقع قيمًا وهمية لتجربة الخطوات. لا يتم حفظ الاسم أو الهاتف أو البريد أو العنوان." },
      { title: "الخدمات الخارجية", text: "لا يتم إرسال بيانات checkout إلى واتساب أو بوابات دفع أو خدمات توصيل." },
      { title: "الحسابات والتواصل", text: "تسجيل حسابات العملاء ونموذج التواصل غير مفعّلين في نسخة العرض." },
    ],
  },
  terms: {
    title: "الشروط والأحكام",
    intro: "تنطبق النقاط التالية على نسخة العرض التجريبية فقط.",
    sections: [
      { title: "المنتجات والأسعار", text: "المعلومات والأسعار والمخزون المعروضة لأغراض توضيحية ولا تمثل عروضًا تجارية." },
      { title: "إتمام الطلب", text: "إتمام الخطوات ينتج محاكاة مرئية فقط ولا ينشئ طلبًا أو التزامًا بالشراء." },
      { title: "لوحة الإدارة", text: "لوحة الإدارة محمية ومخصصة للمعاينة، وعمليات التعديل غير مفعّلة." },
    ],
  },
};

export default async function InformationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (slug === "contact") {
    if (DEMO_MODE) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-10">
          <h1 className="mb-2 text-2xl font-black text-slate-900">تواصل معنا</h1>
          <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm leading-7 text-slate-600">
            نموذج التواصل غير مفعّل في نسخة العرض التجريبية. لن يتم إرسال أو حفظ أي رسالة.
            يمكنك مراجعة <Link className="font-bold text-[#137c72] underline" href="/faq">الأسئلة الشائعة</Link> لمعرفة حدود التجربة.
          </p>
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-2 text-2xl font-black text-slate-900">تواصل معنا</h1>
        <p className="mb-6 text-sm text-slate-600">أرسل استفسارك وسنحتفظ به ضمن رسائل المتجر.</p>
        <ContactForm />
      </div>
    );
  }

  if (slug === "branches") {
    const settings = await getStoreSettings();
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-black text-slate-900">فروعنا</h1>
        <p className="mt-2 text-sm text-slate-600">{DEMO_MODE ? "الفروع المعروضة بيانات توضيحية فقط وليست مواقع استقبال فعلية." : "الفروع المسجلة في إعدادات المتجر لهذه النسخة. يرجى تأكيد العنوان وساعات العمل قبل الزيارة."}</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {settings.branches.map((branch) => <li key={branch} className="rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-800">{branch}</li>)}
        </ul>
        {settings.branches.length === 0 && <p className="mt-6 text-slate-500">لم تُضف فروع للمتجر بعد.</p>}
      </div>
    );
  }

  const page = (DEMO_MODE ? DEMO_INFORMATION_PAGES : INFORMATION_PAGES)[slug];
  if (!page) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-black text-slate-900">{page.title}</h1>
      <p className="mt-3 text-slate-600">{page.intro}</p>
      <div className="mt-6 space-y-4">
        {page.sections.map((section) => (
          <section key={section.title} className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">{section.title}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">{section.text}</p>
          </section>
        ))}
      </div>
    </article>
  );
}