"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { StarRating } from "../../components/StarRating";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-shops"],
    queryFn: () => adminApi.listShops().then((r) => r.data.shops),
    enabled: user?.role === "admin",
  });

  const toggleVerify = useMutation({
    mutationFn: ({ shopId, verified }: { shopId: number; verified: boolean }) =>
      adminApi.verifyShop(shopId, verified),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-shops"] }),
  });

  if (loading) return <div className="py-20 text-center text-zinc-500">Loading…</div>;
  if (!user || user.role !== "admin") {
    router.push("/");
    return null;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Admin Panel</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {(data ?? []).length} total shops
      </p>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800" />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-800 text-left">
              <tr>
                <th className="px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">Shop</th>
                <th className="px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400 hidden sm:table-cell">Owner</th>
                <th className="px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400 hidden md:table-cell">City</th>
                <th className="px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">Rating</th>
                <th className="px-4 py-3 font-medium text-zinc-500 dark:text-zinc-400">Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {(data ?? []).map((shop) => (
                <tr key={shop.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                  <td className="px-4 py-3">
                    <Link href={`/shops/${shop.id}`} className="font-medium text-zinc-900 dark:text-white hover:text-amber-500">
                      {shop.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">
                    {shop.owner?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                    {shop.city}
                  </td>
                  <td className="px-4 py-3">
                    <StarRating rating={shop.avg_rating} count={shop.review_count} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleVerify.mutate({ shopId: shop.id, verified: !shop.is_verified })}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition
                        ${shop.is_verified
                          ? "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                    >
                      {shop.is_verified ? "✓ Verified" : "Unverified"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
