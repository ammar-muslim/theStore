"use client";
import { Check, CircleX, Info } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

export default function ToastContainer() {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 left-6 z-[9999] flex flex-col gap-2"
      role="region"
      aria-label="الإشعارات"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast-enter flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold text-white max-w-xs
            ${t.type === "success" ? "bg-emerald-600" : t.type === "error" ? "bg-red-600" : "bg-slate-800"}`}
        >
          {t.type === "success" ? <Check size={18} aria-hidden="true" /> : t.type === "error" ? <CircleX size={18} aria-hidden="true" /> : <Info size={18} aria-hidden="true" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
