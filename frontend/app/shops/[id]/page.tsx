"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi, reviewsApi, shopsApi, favoritesApi } from "../../../lib/api";
import { ProductList } from "../../../components/ProductList";
import { ReviewCard } from "../../../components/ReviewCard";
import { StarRating } from "../../../components/StarRating";
import { useAuth } from "../../../lib/auth";

export default function ShopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const shopId = Number(id);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  const { data: shopData } = useQuery({
    queryKey: ["shop", shopId],
    queryFn: () => shopsApi.get(shopId).then((r) => r.data.shop),
  });

  const { data: productsData } = useQuery({
    queryKey: ["products", shopId],
    queryFn: () => productsApi.list(shopId).then((r) => r.data.products),
  });

  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", shopId],
    queryFn: () => reviewsApi.list(shopId).then((r) => r.data),
  });

  const { data: favsData } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => favoritesApi.list().then((r) => r.data.shops),
    enabled: !!user,
  });

  const isFav = favsData?.some((s) => s.id === shopId) ?? false;

  const toggleFav = async () => {
    if (!user) return;
    if (isFav) {
      await favoritesApi.remove(shopId);
    } else {
      await favoritesApi.add(shopId);
    }
    queryClient.invalidateQueries({ queryKey: ["favorites"] });
  };

  const submitReview = useMutation({
    mutationFn: () => reviewsApi.create(shopId, reviewRating, reviewComment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", shopId] });
      queryClient.invalidateQueries({ queryKey: ["shop", shopId] });
      setReviewComment("");
      setReviewError("");
    },
    onError: (err: any) => {
      setReviewError(err?.response?.data?.error?.message ?? "Failed to submit review");
    },
  });

  const shop = shopData;

  if (!shop) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-pulse text-zinc-400">Loading…</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-amber-500">Shops</Link>
        <span className="mx-2">›</span>
        <span>{shop.name}</span>
      </nav>

      {/* Shop header */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">{shop.name}</h1>
              {shop.is_verified && (
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  ✓ Verified
                </span>
              )}
            </div>
            <p className="mt-1 text-zinc-500 dark:text-zinc-400">
              {shop.city}{shop.area ? `, ${shop.area}` : ""}
            </p>
            <div className="mt-2">
              <StarRating rating={shop.avg_rating} count={shop.review_count} size="md" />
            </div>
          </div>
          {user && (
            <button
              onClick={toggleFav}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition
                ${isFav
                  ? "border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
                  : "border-zinc-200 hover:border-amber-400 dark:border-zinc-700"
                }`}
            >
              {isFav ? "★ Saved" : "☆ Save"}
            </button>
          )}
        </div>

        {shop.description && (
          <p className="mt-4 text-zinc-700 dark:text-zinc-300">{shop.description}</p>
        )}

        {/* Details */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
          {shop.address && (
            <div className="flex items-start gap-2 text-zinc-600 dark:text-zinc-400">
              <span>📍</span>
              <span>{shop.address}</span>
            </div>
          )}
          {shop.lat && shop.lng && (
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-amber-600 hover:underline dark:text-amber-400"
            >
              🗺 Get Directions
            </a>
          )}
          {shop.phone && (
            <a href={`tel:${shop.phone}`} className="flex items-center gap-2 text-zinc-600 hover:text-amber-600 dark:text-zinc-400">
              📞 {shop.phone}
            </a>
          )}
          {shop.whatsapp && (
            <a
              href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-green-600 hover:underline dark:text-green-400"
            >
              💬 WhatsApp
            </a>
          )}
        </div>
      </div>

      {/* Products */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">Products & Prices</h2>
        <ProductList products={productsData ?? []} />
      </section>

      {/* Reviews */}
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
          Reviews ({reviewsData?.pagination.total ?? 0})
        </h2>

        {/* Leave a review */}
        {user && user.role !== "admin" && (
          <div className="mb-6 rounded-lg bg-zinc-50 p-4 dark:bg-zinc-800">
            <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Leave a Review</h3>
            {/* Star picker */}
            <div className="flex gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setReviewRating(s)}
                  className={`text-2xl ${s <= reviewRating ? "text-amber-400" : "text-zinc-300 dark:text-zinc-600"}`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              placeholder="Share your experience (optional)"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            />
            {reviewError && <p className="mt-1 text-xs text-red-500">{reviewError}</p>}
            <button
              onClick={() => submitReview.mutate()}
              disabled={submitReview.isPending}
              className="mt-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-50"
            >
              {submitReview.isPending ? "Submitting…" : "Submit Review"}
            </button>
          </div>
        )}
        {!user && (
          <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
            <Link href="/auth/login" className="text-amber-500 hover:underline">Sign in</Link> to leave a review.
          </p>
        )}

        {/* Reviews list */}
        <div className="space-y-3">
          {(reviewsData?.reviews ?? []).length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No reviews yet. Be the first!</p>
          ) : (
            reviewsData?.reviews.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                onFlagged={() => queryClient.invalidateQueries({ queryKey: ["reviews", shopId] })}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
