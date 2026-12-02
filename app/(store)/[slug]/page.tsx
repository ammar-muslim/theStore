import { notFound } from "next/navigation";
import { getStoreSettings } from "@/lib/store-queries";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const INFORMATION_PAGES: Record<string, { title: string; intro: string; sections: Array<{ title: string; text: string }> }> = {
  about: {
    title: "من نحن",
    intro: "مدار للإلكترونيات وجهتك لاكتشاف أجهزة الكمبيوتر والهواتف والإلكترونيات واختيار ما يناسب احتياجاتك.",
    sections: [
      { title: "تسوّق بثقة", text: "استعرض المنتجات ومواصفاتها وأسعارها، وأضف ما يناسبك إلى سلة المشتريات." },
      { title: "تأكيد الطلب", text: "أرسل تفاصيل طلبك عبر واتساب، وسيتواصل معك فريق المتجر لتأكيد التوفر والتوصيل والإجمالي النهائي." },
    ],
  },
  faq: {
    title: "الأسئلة الشائعة",
    intro: "إليك إجابات عن التسوق وإرسال الطلبات من متجر مدار.",
    sections: [
      { title: "كيف أطلب منتجًا؟", text: "أضف المنتجات إلى السلة، أدخل بيانات التواصل وعنوان الاستلام، ثم اضغط تأكيد الطلب عبر واتساب لإرسال التفاصيل إلى المتجر." },
      { title: "ما طريقة الدفع المتاحة؟", text: "الدفع نقدًا عند الاستلام بعد تأكيد الطلب والاتفاق على تفاصيله مع فريق المتجر." },
      { title: "هل يتم تأكيد الطلب تلقائيًا؟", text: "لا يُعد الطلب مؤكدًا بمجرد إرساله. سيقوم فريق المتجر بمراجعة المنتجات والتوفر والسعر وتفاصيل التوصيل معك عبر واتساب." },
      { title: "كيف أعرف رسوم وموعد التوصيل؟", text: "يتم تأكيد رسوم وموعد التوصيل وفق عنوانك والمنتجات المطلوبة أثناء التواصل مع المتجر." },
      { title: "هل يمكنني تعديل الطلب؟", text: "يمكنك طلب تعديل المنتجات أو الكميات أثناء محادثة التأكيد وقبل اعتماد الطلب." },
    ],
  },
  "return-policy": {
    title: "سياسة الاستبدال والاسترجاع",
    intro: "نحرص على مساعدتك في الحصول على المنتج المناسب. يرجى مراجعة فريق المتجر قبل إتمام الشراء لمعرفة الشروط المطبقة على المنتج.",
    sections: [
      { title: "قبل تأكيد الطلب", text: "تأكد من مراجعة مواصفات المنتج وسعره وتفاصيله، ويمكنك الاستفسار عن أي نقطة عبر واتساب قبل تأكيد الطلب." },
      { title: "طلبات الاستبدال أو الاسترجاع", text: "للاستفسار عن استبدال أو استرجاع منتج، تواصل مع المتجر واذكر المنتج وتاريخ الاستلام وسبب الطلب حتى يتم توضيح الإجراء المناسب." },
    ],
  },
  privacy: {
    title: "سياسة الخصوصية",
    intro: "نوضح لك كيف تُستخدم البيانات التي تدخلها عند إرسال طلبك من المتجر.",
    sections: [
      { title: "بيانات الطلب", text: "تُدرج بيانات الاسم ورقم الهاتف والبريد الإلكتروني والعنوان وملاحظات الطلب ضمن الرسالة التي تفتحها لإرسالها إلى حساب المتجر على واتساب." },
      { title: "إرسال البيانات إلى واتساب", text: "لا تُرسل الرسالة تلقائيًا؛ تفتح محادثة واتساب وتراجع محتواها ثم تختار إرسالها بنفسك. يخضع استخدام واتساب لسياسة الخصوصية الخاصة بالخدمة." },
      { title: "التخزين والحسابات", text: "لا ينشئ الموقع سجل طلب دائمًا عند الضغط على زر واتساب. يبدأ التواصل ومراجعة الطلب بعد إرسال الرسالة إلى المتجر." },
    ],
  },
  terms: {
    title: "الشروط والأحكام",
    intro: "تسري هذه الشروط على استخدام متجر مدار وإرسال طلبات المنتجات.",
    sections: [
      { title: "المنتجات والأسعار", text: "تعرض صفحات المنتجات معلومات وأسعارًا لمساعدتك على الاختيار. يتم تأكيد التوفر والسعر النهائي قبل اعتماد الطلب من فريق المتجر." },
      { title: "إرسال الطلب", text: "إرسال تفاصيل السلة عبر واتساب هو طلب شراء مبدئي، ولا يصبح الطلب مؤكدًا إلا بعد مراجعة التفاصيل والاتفاق عليها مع المتجر." },
      { title: "الدفع والتوصيل", text: "يتم الاتفاق على تفاصيل التوصيل ورسومه، ويكون الدفع نقدًا عند الاستلام ما لم يتم الاتفاق مع المتجر على خلاف ذلك." },
      { title: "المعلومات المدخلة", text: "يرجى التأكد من صحة رقم الهاتف والعنوان وبيانات التواصل لتسهيل متابعة الطلب." },
    ],
  },
};

export default async function InformationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (slug === "contact") {
    const whatsappUrl = buildWhatsAppLink("السلام عليكم، لدي استفسار بخصوص متجر مدار.");
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-2 text-2xl font-black text-slate-900">تواصل معنا</h1>
        <p className="mb-6 text-sm leading-7 text-slate-600">يسعد فريق مدار بالإجابة عن استفساراتك حول المنتجات والطلبات.</p>
        {whatsappUrl ? (
          <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex rounded-xl bg-[#137c72] px-6 py-3 font-bold text-white hover:bg-[#0b5e58]">تواصل معنا عبر واتساب</a>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">يمكنك التواصل معنا عبر واتساب للاستفسارات والطلبات.</p>
        )}
      </div>
    );
  }

  if (slug === "branches") {
    const settings = await getStoreSettings();
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-black text-slate-900">فروعنا</h1>
        <p className="mt-2 text-sm text-slate-600">للتأكد من عنوان الفرع ومواعيد العمل قبل الزيارة، يرجى التواصل مع المتجر.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {settings.branches.map((branch) => <li key={branch} className="rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-800">{branch}</li>)}
        </ul>
        {settings.branches.length === 0 && <p className="mt-6 text-slate-500">لا توجد فروع مضافة حاليًا.</p>}
      </div>
    );
  }

  const page = INFORMATION_PAGES[slug];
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
