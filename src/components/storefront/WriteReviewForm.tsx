"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type ExistingReview = { rating: number; body: string | null; approved: boolean };

export function WriteReviewForm({
  productId,
  isLoggedIn,
  hasPurchased,
  existingReview,
}: {
  productId: string;
  isLoggedIn: boolean;
  hasPurchased: boolean;
  existingReview: ExistingReview | null;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(existingReview?.rating ?? 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [body, setBody] = useState(existingReview?.body ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<ExistingReview | null>(existingReview);

  if (!isLoggedIn) {
    return (
      <p className="text-sm text-muted border-t border-line pt-4 mt-4">
        <Link href="/login" className="text-blue font-medium">
          Log in
        </Link>{" "}
        to write a review.
      </p>
    );
  }

  if (!hasPurchased) {
    return (
      <p className="text-sm text-muted border-t border-line pt-4 mt-4">
        Purchase this product to write a review.
      </p>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      setError("Please select a star rating");
      return;
    }
    setLoading(true);
    setError(null);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating, body: body || undefined }),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(typeof data?.error === "string" ? data.error : "Could not submit review");
      return;
    }

    setSubmitted({ rating, body: body || null, approved: false });
    router.refresh();
  }

  return (
    <div className="border-t border-line pt-4 mt-4">
      <h4 className="text-sm font-bold mb-2.5">{submitted ? "Update your review" : "Write a review"}</h4>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-1 text-2xl leading-none">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className={star <= (hoverRating || rating) ? "text-accent-amber" : "text-[#dde3ea]"}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
            >
              ★
            </button>
          ))}
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="Share your experience with this product (optional)"
          className="w-full border border-line rounded px-3 py-2 text-sm"
        />
        {error && <p className="text-sale text-xs">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="bg-blue text-white rounded px-4 py-2 text-sm font-semibold disabled:opacity-50"
        >
          {loading ? "Submitting…" : submitted ? "Update review" : "Submit review"}
        </button>
        {submitted && (
          <p className="text-xs text-muted">
            {submitted.approved ? "Your review is published." : "Your review is awaiting approval."}
          </p>
        )}
      </form>
    </div>
  );
}
