"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { shopsApi, type ShopsParams } from "../lib/api";
import type { FilterValues } from "../components/FilterPanel";
import { FilterPanel } from "../components/FilterPanel";
import { ShopCard } from "../components/ShopCard";

// Mapbox needs browser APIs, load client-side only
const ShopMap = dynamic(() => import("../components/ShopMap").then((m) => m.ShopMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-zinc-400">Loading map…</div>
  ),
});

const DEFAULT_FILTERS: FilterValues = {
  search: "",
  city: "",
  category: "",
  verified: false,
  sort: "newest",
  min_price: "",
  max_price: "",
};

export default function ShopsPage() {
  const [view, setView] = useState<"list" | "map">("list");
  const [filters, setFilters] = useState<FilterValues>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedFilters, setDebouncedFilters] = useState<FilterValues>(DEFAULT_FILTERS);

  // Debounce filter changes
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedFilters(filters);
      setPage(1);
    }, 350);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [filters]);

  const buildParams = useCallback(
    (f: FilterValues): ShopsParams => ({
      search: f.search || undefined,
      city: f.city || undefined,
      category: f.category || undefined,
      verified: f.verified || undefined,
      sort: f.sort,
      min_price: f.min_price ? Number(f.min_price) : undefined,
      max_price: f.max_price ? Number(f.max_price) : undefined,
      lat: userCoords?.lat,
      lng: userCoords?.lng,
      page,
      page_size: 20,
    }),
    [userCoords, page]
  );

  const { data, isLoading } = useQuery({
    queryKey: ["shops", debouncedFilters, page, userCoords],
    queryFn: () => shopsApi.list(buildParams(debouncedFilters)).then((r) => r.data),
  });

  const { data: mapData } = useQuery({
    queryKey: ["shops-map", debouncedFilters, userCoords],
    queryFn: () =>
      shopsApi.map({ search: debouncedFilters.search, verified: debouncedFilters.verified || undefined }).then((r) => r.data),
    enabled: view === "map",
  });

  const locateMe = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setFilters((f) => ({ ...f, sort: "nearest" }));
      },
      () => alert("Location permission denied.")
    );
  };

  const shops = data?.shops ?? [];
  const pagination = data?.pagination;

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      {/* Sidebar filters */}
      <aside className="w-full lg:w-64 lg:shrink-0">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Filters</h2>
          <button
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            Reset
          </button>
        </div>
        <FilterPanel values={filters} onChange={setFilters} />
      </aside>

      {/* Main content */}
      <main className="flex-1">
        {/* Toolbar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Solar Shops</h1>
            {pagination && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{pagination.total} shops found</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={locateMe}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              📍 Near me
            </button>
            {/* View toggle */}
            <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden">
              <button
                onClick={() => setView("list")}
                className={`px-3 py-1.5 text-sm ${view === "list" ? "bg-amber-500 text-white" : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"}`}
              >
                ☰ List
              </button>
              <button
                onClick={() => setView("map")}
                className={`px-3 py-1.5 text-sm ${view === "map" ? "bg-amber-500 text-white" : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"}`}
              >
                🗺 Map
              </button>
            </div>
          </div>
        </div>

        {/* List view */}
        {view === "list" && (
          <>
            {isLoading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-36 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
                ))}
              </div>
            ) : shops.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center text-zinc-500 dark:text-zinc-400">
                <p className="text-2xl mb-2">🔍</p>
                <p>No shops found matching your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {shops.map((shop) => (
                  <ShopCard key={shop.id} shop={shop} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  ← Prev
                </button>
                <span className="text-sm text-zinc-500">
                  {page} / {pagination.pages}
                </span>
                <button
                  disabled={page === pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}

        {/* Map view */}
        {view === "map" && (
          <div className="h-[600px] w-full">
            <ShopMap
              markers={mapData?.markers ?? []}
              userCoords={userCoords}
            />
          </div>
        )}
      </main>
    </div>
  );
}
