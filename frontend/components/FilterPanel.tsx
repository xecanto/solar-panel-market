"use client";

const CATEGORIES = [
  { value: "", label: "All categories" },
  { value: "panel", label: "Solar Panels" },
  { value: "inverter", label: "Inverters" },
  { value: "battery", label: "Batteries" },
  { value: "mounting", label: "Mounting" },
  { value: "wiring", label: "Wiring/Cables" },
  { value: "accessory", label: "Accessories" },
  { value: "service", label: "Services" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "rating_desc", label: "Highest Rated" },
  { value: "most_reviewed", label: "Most Reviewed" },
  { value: "recently_updated", label: "Recently Updated" },
  { value: "nearest", label: "Nearest (requires location)" },
];

export interface FilterValues {
  search: string;
  city: string;
  category: string;
  verified: boolean;
  sort: string;
  min_price: string;
  max_price: string;
}

interface FilterPanelProps {
  values: FilterValues;
  onChange: (values: FilterValues) => void;
}

export function FilterPanel({ values, onChange }: FilterPanelProps) {
  const set = (key: keyof FilterValues, val: string | boolean) =>
    onChange({ ...values, [key]: val });

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 space-y-4">
      {/* Search */}
      <div>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Search</label>
        <input
          type="text"
          placeholder="Shop name, city, area…"
          value={values.search}
          onChange={(e) => set("search", e.target.value)}
          className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
        />
      </div>

      {/* City */}
      <div>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">City</label>
        <input
          type="text"
          placeholder="Lahore, Karachi…"
          value={values.city}
          onChange={(e) => set("city", e.target.value)}
          className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
        />
      </div>

      {/* Category */}
      <div>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Product Category</label>
        <select
          value={values.category}
          onChange={(e) => set("category", e.target.value)}
          className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {/* Price range */}
      <div>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Price Range (PKR)</label>
        <div className="mt-1 flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={values.min_price}
            onChange={(e) => set("min_price", e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
          />
          <input
            type="number"
            placeholder="Max"
            value={values.max_price}
            onChange={(e) => set("max_price", e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
          />
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Sort By</label>
        <select
          value={values.sort}
          onChange={(e) => set("sort", e.target.value)}
          className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-amber-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Verified only */}
      <label className="flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          checked={values.verified}
          onChange={(e) => set("verified", e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300 accent-amber-500"
        />
        <span className="text-sm text-zinc-700 dark:text-zinc-300">Verified shops only</span>
      </label>
    </div>
  );
}
