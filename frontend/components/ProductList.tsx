import type { Product } from "../lib/types";

const CATEGORY_LABELS: Record<string, string> = {
  panel: "Solar Panels",
  inverter: "Inverters",
  battery: "Batteries",
  mounting: "Mounting Structure",
  wiring: "Wiring & Cables",
  accessory: "Accessories",
  service: "Services",
};

const STOCK_BADGE: Record<string, string> = {
  in_stock: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  limited: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  out_of_stock: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const STOCK_LABELS: Record<string, string> = {
  in_stock: "In Stock",
  limited: "Limited",
  out_of_stock: "Out of Stock",
};

interface ProductListProps {
  products: Product[];
}

function ProductRow({ product }: { product: Product }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-zinc-900 dark:text-white">
          {product.brand ? `${product.brand}${product.model ? ` ${product.model}` : ""}` : product.model ?? "—"}
        </p>
        {product.specs && Object.keys(product.specs).length > 0 && (
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
            {Object.entries(product.specs)
              .map(([k, v]) => `${k}: ${v}`)
              .join(" · ")}
          </p>
        )}
        <p className="mt-0.5 text-xs text-zinc-400">
          per {product.unit_type.replace("per_", "")} · updated {new Date(product.updated_at).toLocaleDateString()}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="font-semibold text-zinc-900 dark:text-white">
          {product.currency} {product.price.toLocaleString()}
        </p>
        <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-medium ${STOCK_BADGE[product.stock_status] ?? ""}`}>
          {STOCK_LABELS[product.stock_status]}
        </span>
      </div>
    </div>
  );
}

export function ProductList({ products }: ProductListProps) {
  if (products.length === 0) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400 py-4">No products listed yet.</p>;
  }

  // Group by category
  const grouped = products.reduce<Record<string, Product[]>>((acc, p) => {
    (acc[p.category] = acc[p.category] || []).push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([cat, prods]) => (
        <div key={cat}>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400 mb-1">
            {CATEGORY_LABELS[cat] ?? cat}
          </h4>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {prods.map((p) => <ProductRow key={p.id} product={p} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
