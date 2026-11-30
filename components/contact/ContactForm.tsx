"use client";
import { useState } from "react";

export default function ContactForm() {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setMessage("");
    setSent(false);
    const formData = new FormData(event.currentTarget);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData)),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر إرسال الرسالة");
      event.currentTarget.reset();
      setMessage(data.message || "تم استلام رسالتك.");
      setSent(true);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "تعذر إرسال الرسالة");
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm font-semibold text-slate-700">الاسم<input name="name" required minLength={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">البريد الإلكتروني<input name="email" required type="email" dir="ltr" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">رقم الهاتف<input name="phone" type="tel" dir="ltr" className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
        <label className="space-y-1 text-sm font-semibold text-slate-700">الموضوع<input name="subject" required className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
      </div>
      <label className="block space-y-1 text-sm font-semibold text-slate-700">الرسالة<textarea name="message" required minLength={5} rows={5} className="w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label>
      {message && <p role={sent ? "status" : "alert"} className={`text-sm ${sent ? "text-emerald-700" : "text-red-600"}`}>{message}</p>}
      <button disabled={sending} className="rounded-lg bg-[#f37021] px-5 py-3 font-bold text-white disabled:opacity-60">{sending ? "جارٍ الإرسال..." : "إرسال الرسالة"}</button>
    </form>
  );
}