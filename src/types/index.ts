export interface TimeInterval {
  open: string; // "HH:MM"
  close: string; // "HH:MM"
}

export interface DaySchedule {
  day_of_week: number; // 0 = Domingo .. 6 = Sábado
  is_closed: boolean;
  is_24h: boolean;
  intervals: TimeInterval[];
}

export interface Segment {
  id: string;
  name: string;
  slug: string;
  is_custom: boolean;
}

export interface Store {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  banner_url?: string | null;
  segment_id: string | null;
  segment_name: string;
  whatsapp_country_code: string;
  whatsapp_number: string | null;
  timezone: string;
  is_published: boolean;
  recovery_email?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  store_id: string;
  name: string;
  position: number;
  is_active: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  store_id: string;
  url: string;
  storage_path: string | null;
  position: number;
  is_primary: boolean;
}

export interface ProductVariation {
  id: string;
  product_id: string;
  store_id: string;
  group_name: string;
  option_name: string;
  price_cents: number | null;
  stock_quantity: number | null;
  position: number;
}

export interface ProductAttribute {
  id: string;
  product_id: string;
  store_id: string;
  label: string;
  value: string;
  position: number;
}

export interface Product {
  id: string;
  store_id: string;
  category_id: string | null;
  name: string;
  description: string;
  price_cents: number;
  promo_price_cents: number | null;
  track_stock: boolean;
  stock_quantity: number;
  unit: string;
  sku: string | null;
  brand: string | null;
  is_active: boolean;
  is_featured: boolean;
  position: number;
  images: ProductImage[];
  variations: ProductVariation[];
  attributes: ProductAttribute[];
  created_at: string;
  updated_at: string;
}

export interface StoreWithDetails {
  store: Store;
  hours: DaySchedule[];
  categories: Category[];
  products: Product[];
}

export interface RecoveryCodeInfo {
  id: string;
  store_id: string;
  created_at: string;
  revoked_at: string | null;
  last_used_at: string | null;
  failed_attempts: number;
  max_attempts: number;
}
