export function buildWhatsAppLink(message: string): string | null {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return null;
  const phone = process.env.NEXT_PUBLIC_STORE_WHATSAPP_PHONE?.replace(/\D/g, "");
  if (!phone || phone.length < 8) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
