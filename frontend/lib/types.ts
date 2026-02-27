export type UserRole = "customer" | "shop_owner" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Shop {
  id: number;
  name: string;
  description: string | null;
  city: string;
  area: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  whatsapp: string | null;
  is_verified: boolean;
  avg_rating: number | null;
  review_count: number;
  distance_km?: number;
  created_at: string;
  updated_at: string;
  owner?: User;
}

export interface MapMarker {
  id: number;
  name: string;
  lat: number;
  lng: number;
  is_verified: boolean;
  avg_rating: number | null;
  city: string;
}

export type ProductCategory =
  | "panel"
  | "inverter"
  | "battery"
  | "mounting"
  | "wiring"
  | "accessory"
  | "service";

export type StockStatus = "in_stock" | "out_of_stock" | "limited";

export interface PriceHistory {
  price: number;
  recorded_at: string;
}

export interface Product {
  id: number;
  shop_id: number;
  category: ProductCategory;
  brand: string | null;
  model: string | null;
  unit_type: string;
  specs: Record<string, unknown> | null;
  price: number;
  currency: string;
  stock_status: StockStatus;
  updated_at: string;
  price_history?: PriceHistory[];
}

export interface Review {
  id: number;
  shop_id: number;
  rating: number;
  comment: string | null;
  is_flagged: boolean;
  author: User;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  page: number;
  page_size: number;
  total: number;
  pages: number;
}

export interface ShopsResponse {
  shops: Shop[];
  pagination: Pagination;
}

export interface ReviewsResponse {
  reviews: Review[];
  pagination: Pagination;
}
