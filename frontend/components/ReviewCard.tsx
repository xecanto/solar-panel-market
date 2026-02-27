import type { Review } from "../lib/types";
import { StarRating } from "./StarRating";
import { useAuth } from "../lib/auth";
import { reviewsApi } from "../lib/api";

interface ReviewCardProps {
  review: Review;
  onFlagged?: () => void;
}

export function ReviewCard({ review, onFlagged }: ReviewCardProps) {
  const { user } = useAuth();

  const handleFlag = async () => {
    if (!confirm("Report this review?")) return;
    await reviewsApi.flag(review.shop_id, review.id);
    onFlagged?.();
  };

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-medium text-sm text-zinc-900 dark:text-white">
            {review.author.name}
          </span>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
            {new Date(review.created_at).toLocaleDateString()}
            {review.updated_at !== review.created_at && " (edited)"}
          </p>
        </div>
        <StarRating rating={review.rating} />
      </div>
      {review.comment && (
        <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">{review.comment}</p>
      )}
      {user && user.id !== review.author.id && (
        <button
          onClick={handleFlag}
          className="mt-2 text-xs text-zinc-400 hover:text-red-500"
        >
          Report
        </button>
      )}
    </div>
  );
}
