export function buildWhatsAppLink(message: string): string | null {
  const phone = process.env.NEXT_PUBLIC_STORE_WHATSAPP_PHONE?.replace(/\D/g, "");
  if (!phone || phone.length < 8) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
