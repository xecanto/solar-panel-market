"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { shopsApi, productsApi } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import type { Product, ProductCategory, StockStatus } from "../../lib/types";
import { ProductList } from "../../components/ProductList";

const CATEGORIES: ProductCategory[] = [
  "panel", "inverter", "battery", "mounting", "wiring", "accessory", "service",
];

const UNIT_TYPES = ["per_watt", "per_piece", "per_kw", "per_set"];
const STOCK_STATUSES: StockStatus[] = ["in_stock", "out_of_stock", "limited"];

interface ProductForm {
  category: ProductCategory;
  brand: string;
  model: string;
  unit_type: string;
  price: string;
  stock_status: StockStatus;
  specs: string; // JSON string
}

const EMPTY_FORM: ProductForm = {
  category: "panel",
  brand: "",
  model: "",
  unit_type: "per_piece",
  price: "",
  stock_status: "in_stock",
  specs: "",
};

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [shopForm, setShopForm] = useState({
    name: "", city: "", area: "", description: "", address: "",
    lat: "", lng: "", phone: "", whatsapp: "",
  });
  const [shopError, setShopError] = useState("");
  const [productForm, setProductForm] = useState<ProductForm>(EMPTY_FORM);
  const [productError, setProductError] = useState("");
  const [editingShopId, setEditingShopId] = useState<number | null>(null);

  const { data: myShops, isLoading: shopsLoading } = useQuery({
    queryKey: ["my-shops"],
    queryFn: () => shopsApi.list({ page_size: 100 }).then((r) =>
      r.data.shops.filter((s) => s.owner?.id === user?.id)
    ),
    enabled: !!user,
  });

  const { data: selectedShopProducts } = useQuery({
    queryKey: ["dashboard-products", editingShopId],
    queryFn: () => productsApi.list(editingShopId!).then((r) => r.data.products),
    enabled: !!editingShopId,
  });

  const createShop = useMutation({
    mutationFn: () =>
      shopsApi.create({
        name: shopForm.name, city: shopForm.city, area: shopForm.area || undefined,
        description: shopForm.description || undefined, address: shopForm.address || undefined,
        lat: shopForm.lat ? Number(shopForm.lat) : undefined,
        lng: shopForm.lng ? Number(shopForm.lng) : undefined,
        phone: shopForm.phone || undefined, whatsapp: shopForm.whatsapp || undefined,
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["my-shops"] });
      setEditingShopId(res.data.shop.id);
      setShopError("");
    },
    onError: (err: any) => setShopError(err?.response?.data?.error?.message ?? "Failed to create shop"),
  });

  const addProduct = useMutation({
    mutationFn: () => {
      let specs: Record<string, unknown> | undefined;
      try { specs = productForm.specs ? JSON.parse(productForm.specs) : undefined; } catch { specs = undefined; }
      return productsApi.create(editingShopId!, {
        category: productForm.category,
        brand: productForm.brand || undefined,
        model: productForm.model || undefined,
        unit_type: productForm.unit_type,
        price: Number(productForm.price),
        stock_status: productForm.stock_status,
        specs,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-products", editingShopId] });
      setProductForm(EMPTY_FORM);
      setProductError("");
    },
    onError: (err: any) => setProductError(err?.response?.data?.error?.message ?? "Failed to add product"),
  });

  const deleteProduct = useMutation({
    mutationFn: (productId: number) => productsApi.delete(editingShopId!, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dashboard-products", editingShopId] }),
  });

  if (loading) return <div className="py-20 text-center text-zinc-500">Loading…</div>;
  if (!user) { router.push("/auth/login"); return null; }
  if (user.role === "customer") {
    return (
      <div className="py-20 text-center text-zinc-500">
        <p>This page is for shop owners.</p>
        <p className="text-sm mt-1">Register as a shop owner to access the dashboard.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Shop Dashboard</h1>

      {/* My Shops List */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-white mb-3">Your Shops</h2>
        {shopsLoading ? (
          <p className="text-sm text-zinc-400">Loading…</p>
        ) : (myShops ?? []).length === 0 ? (
          <p className="text-sm text-zinc-500">No shops yet. Create one below.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {(myShops ?? []).map((s) => (
              <button
                key={s.id}
                onClick={() => setEditingShopId(s.id)}
                className={`rounded-lg border px-4 py-2 text-sm transition
                  ${editingShopId === s.id
                    ? "border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
                    : "border-zinc-200 hover:border-amber-300 dark:border-zinc-700"
                  }`}
              >
                {s.name}
                {s.is_verified && <span className="ml-1 text-xs text-green-600">✓</span>}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Create New Shop */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-white mb-4">Create New Shop</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(["name", "city", "area", "address", "phone", "whatsapp"] as const).map((f) => (
            <div key={f}>
              <label className="text-xs font-medium capitalize text-zinc-500 dark:text-zinc-400">{f}</label>
              <input
                value={shopForm[f]}
                onChange={(e) => setShopForm((prev) => ({ ...prev, [f]: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                placeholder={f === "name" ? "Required" : "Optional"}
              />
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Latitude</label>
            <input
              type="number"
              value={shopForm.lat}
              onChange={(e) => setShopForm((p) => ({ ...p, lat: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              placeholder="e.g. 31.5204"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Longitude</label>
            <input
              type="number"
              value={shopForm.lng}
              onChange={(e) => setShopForm((p) => ({ ...p, lng: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              placeholder="e.g. 74.3587"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Description</label>
            <textarea
              rows={2}
              value={shopForm.description}
              onChange={(e) => setShopForm((p) => ({ ...p, description: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
        </div>
        {shopError && <p className="mt-2 text-sm text-red-500">{shopError}</p>}
        <button
          onClick={() => createShop.mutate()}
          disabled={!shopForm.name || !shopForm.city || createShop.isPending}
          className="mt-3 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-40"
        >
          {createShop.isPending ? "Creating…" : "Create Shop"}
        </button>
      </section>

      {/* Manage Products */}
      {editingShopId && (
        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 space-y-4">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
            Products — {myShops?.find((s) => s.id === editingShopId)?.name}
          </h2>

          {/* Add product form */}
          <div className="rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800 space-y-3">
            <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Add Product</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Category *</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value as ProductCategory }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Brand</label>
                <input
                  value={productForm.brand}
                  onChange={(e) => setProductForm((p) => ({ ...p, brand: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  placeholder="e.g. JA Solar"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Model</label>
                <input
                  value={productForm.model}
                  onChange={(e) => setProductForm((p) => ({ ...p, model: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Price (PKR) *</label>
                <input
                  type="number"
                  value={productForm.price}
                  onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Unit Type</label>
                <select
                  value={productForm.unit_type}
                  onChange={(e) => setProductForm((p) => ({ ...p, unit_type: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                >
                  {UNIT_TYPES.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Stock Status</label>
                <select
                  value={productForm.stock_status}
                  onChange={(e) => setProductForm((p) => ({ ...p, stock_status: e.target.value as StockStatus }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                >
                  {STOCK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2 sm:col-span-3">
                <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Specs (JSON, optional)</label>
                <input
                  value={productForm.specs}
                  onChange={(e) => setProductForm((p) => ({ ...p, specs: e.target.value }))}
                  placeholder='{"wattage":"550W","efficiency":"21.3%"}'
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2 py-2 text-sm font-mono outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                />
              </div>
            </div>
            {productError && <p className="text-sm text-red-500">{productError}</p>}
            <button
              onClick={() => addProduct.mutate()}
              disabled={!productForm.price || addProduct.isPending}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-40"
            >
              {addProduct.isPending ? "Adding…" : "Add Product"}
            </button>
          </div>

          {/* Products list with delete */}
          <div className="relative">
            <ProductList products={selectedShopProducts ?? []} />
            {(selectedShopProducts ?? []).length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">Delete product</p>
                <div className="flex flex-wrap gap-2">
                  {(selectedShopProducts ?? []).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => deleteProduct.mutate(p.id)}
                      className="rounded border border-red-200 px-2 py-1 text-xs text-red-500 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                    >
                      × {p.category} {p.brand ?? ""} {p.model ?? ""}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
