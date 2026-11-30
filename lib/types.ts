export type UserRole = "ADMIN" | "CUSTOMER";

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  city: string | null;
  address: string | null;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  description: string | null;
  image_url: string | null;
  icon: string | null;
  sort_order: number;
  is_active: number;
  product_count?: number;
  children?: Category[];
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  short_description: string | null;
  description: string;
  specs: Record<string, string>;
  price: number;
  old_price: number | null;
  stock: number;
  rating: number;
  review_count: number;
  images: string[];
  is_featured: boolean;
  is_deal: boolean;
  is_new: boolean;
  is_active: boolean;
  warranty_months: number;
  created_at: string;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number | null;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export type BannerPosition = "HERO" | "PROMO_GRID" | "STRIP";

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  badge_text: string | null;
  cta_text: string | null;
  cta_link: string;
  image_url: string;
  bg_color: string;
  position: BannerPosition;
  sort_order: number;
  is_active: boolean;
}

export type ShippingMethod = "HOME_DELIVERY" | "STORE_PICKUP";
export type PaymentMethod =
  | "COD"
  | "CARD_MOCK"
  | "VALU_MOCK"
  | "BANK_INSTALLMENT_MOCK";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_sku: string;
  product_image: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  governorate: string;
  city: string;
  address: string;
  notes: string | null;
  shipping_method: ShippingMethod;
  pickup_branch: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  status: OrderStatus;
  subtotal: number;
  shipping_fee: number;
  discount_amount: number;
  total: number;
  coupon_code: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface StoreSettings {
  store_name: string;
  store_tagline: string;
  hotline: string;
  support_email: string;
  shipping_fee: number;
  free_shipping_threshold: number;
  payment_mode: "MOCK_SAFE" | "LIVE";
  enable_cod: boolean;
  enable_card: boolean;
  enable_valu: boolean;
  enable_bank_installment: boolean;
  enable_home_delivery: boolean;
  enable_store_pickup: boolean;
  branches: string[];
  announcement_text: string;
}

export interface CartItem {
  productId: number;
  name: string;
  slug: string;
  price: number;
  oldPrice: number | null;
  image: string;
  stock: number;
  brand: string;
  sku: string;
  quantity: number;
}
