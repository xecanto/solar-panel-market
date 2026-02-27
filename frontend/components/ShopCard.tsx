import Link from "next/link";
import type { Shop } from "../lib/types";
import { StarRating } from "./StarRating";

interface ShopCardProps {
  shop: Shop;
}

export function ShopCard({ shop }: ShopCardProps) {
  return (
    <Link href={`/shops/${shop.id}`}>
      <div className="group rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-amber-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-amber-700">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-zinc-900 truncate dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400">
                {shop.name}
              </h3>
              {shop.is_verified && (
                <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  ✓ Verified
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
              {shop.city}{shop.area ? `, ${shop.area}` : ""}
            </p>
          </div>
          {shop.distance_km != null && (
            <span className="shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
              {shop.distance_km} km
            </span>
          )}
        </div>

        {/* Description */}
        {shop.description && (
          <p className="mt-2 text-sm text-zinc-600 line-clamp-2 dark:text-zinc-400">
            {shop.description}
          </p>
        )}

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between">
          <StarRating rating={shop.avg_rating} count={shop.review_count} />
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            {shop.review_count} review{shop.review_count !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </Link>
  );
}
