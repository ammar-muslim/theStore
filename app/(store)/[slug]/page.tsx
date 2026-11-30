import { notFound } from "next/navigation";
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

export default async function InformationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (slug === "contact") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-2 text-2xl font-black text-slate-900">تواصل معنا</h1>
        <p className="mb-6 text-sm text-slate-600">أرسل استفسارك وسنحتفظ به ضمن رسائل المتجر.</p>
        <ContactForm />
      </div>
    );
  }

  if (slug === "branches") {
    const settings = getStoreSettings();
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-black text-slate-900">فروعنا</h1>
        <p className="mt-2 text-sm text-slate-600">الفروع المسجلة في إعدادات المتجر لهذه النسخة. يرجى تأكيد العنوان وساعات العمل قبل الزيارة.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {settings.branches.map((branch) => <li key={branch} className="rounded-xl border border-slate-200 bg-white p-4 font-semibold text-slate-800">{branch}</li>)}
        </ul>
        {settings.branches.length === 0 && <p className="mt-6 text-slate-500">لم تُضف فروع للمتجر بعد.</p>}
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