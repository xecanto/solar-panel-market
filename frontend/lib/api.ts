import axios from "axios";
import type {
  MapMarker,
  Product,
  Review,
  ReviewsResponse,
  Shop,
  ShopsResponse,
  User,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

const client = axios.create({ baseURL: BASE });

// Attach JWT from localStorage on every request
client.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (body: {
    name: string;
    email: string;
    password: string;
    role: string;
  }) => client.post<{ access_token: string; refresh_token: string; user: User }>("/auth/register", body),

  login: (email: string, password: string) =>
    client.post<{ access_token: string; refresh_token: string; user: User }>("/auth/login", {
      email,
      password,
    }),

  me: () => client.get<{ user: User }>("/auth/me"),
};

// ─── Shops ─────────────────────────────────────────────────────────────────────

export interface ShopsParams {
  search?: string;
  city?: string;
  category?: string;
  verified?: boolean;
  min_price?: number;
  max_price?: number;
  sort?: string;
  lat?: number;
  lng?: number;
  page?: number;
  page_size?: number;
}

export const shopsApi = {
  list: (params: ShopsParams) =>
    client.get<ShopsResponse>("/shops", { params }),

  map: (params?: Omit<ShopsParams, "page" | "page_size">) =>
    client.get<{ markers: MapMarker[] }>("/shops/map", { params }),

  get: (id: number) => client.get<{ shop: Shop }>(`/shops/${id}`),

  create: (body: Partial<Shop>) => client.post<{ shop: Shop }>("/shops", body),

  update: (id: number, body: Partial<Shop>) =>
    client.patch<{ shop: Shop }>(`/shops/${id}`, body),
};

// ─── Products ──────────────────────────────────────────────────────────────────

export const productsApi = {
  list: (shopId: number, category?: string) =>
    client.get<{ products: Product[] }>(`/shops/${shopId}/products`, {
      params: category ? { category } : undefined,
    }),

  create: (shopId: number, body: Partial<Product>) =>
    client.post<{ product: Product }>(`/shops/${shopId}/products`, body),

  update: (shopId: number, productId: number, body: Partial<Product>) =>
    client.patch<{ product: Product }>(
      `/shops/${shopId}/products/${productId}`,
      body
    ),

  delete: (shopId: number, productId: number) =>
    client.delete(`/shops/${shopId}/products/${productId}`),
};

// ─── Reviews ───────────────────────────────────────────────────────────────────

export const reviewsApi = {
  list: (shopId: number, page = 1) =>
    client.get<ReviewsResponse>(`/shops/${shopId}/reviews`, {
      params: { page },
    }),

  create: (shopId: number, rating: number, comment?: string) =>
    client.post<{ review: Review }>(`/shops/${shopId}/reviews`, {
      rating,
      comment,
    }),

  update: (shopId: number, reviewId: number, body: { rating?: number; comment?: string }) =>
    client.patch<{ review: Review }>(`/shops/${shopId}/reviews/${reviewId}`, body),

  flag: (shopId: number, reviewId: number) =>
    client.post(`/shops/${shopId}/reviews/${reviewId}/flag`),
};

// ─── Favorites ─────────────────────────────────────────────────────────────────

export const favoritesApi = {
  list: () => client.get<{ shops: Shop[] }>("/favorites"),
  add: (shopId: number) => client.post(`/favorites/${shopId}`),
  remove: (shopId: number) => client.delete(`/favorites/${shopId}`),
};

// ─── Admin ─────────────────────────────────────────────────────────────────────

export const adminApi = {
  listShops: () => client.get<{ shops: Shop[] }>("/admin/shops"),
  verifyShop: (shopId: number, is_verified: boolean) =>
    client.patch<{ shop: Shop }>(`/admin/shops/${shopId}/verify`, {
      is_verified,
    }),
  deleteReview: (reviewId: number) =>
    client.delete(`/admin/reviews/${reviewId}`),
};

export default client;
