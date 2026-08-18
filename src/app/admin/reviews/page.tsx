import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { Badge } from "@/components/admin/Badge";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await getCurrentUser();
  if (!can(user, "review.moderate")) redirect("/admin/dashboard");

  const { status } = await searchParams;
  const where = status === "approved" ? { approved: true } : status === "all" ? {} : { approved: false };

  const reviews = await prisma.review.findMany({
    where,
    include: { product: true, user: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">Reviews</h1>
        <p className="text-muted text-sm mt-1">
          Moderate reviews submitted on the storefront. Only approved reviews count toward a product&apos;s rating.
        </p>
      </div>

      <div className="flex gap-2 mb-4 text-sm">
        {[
          { key: "pending", label: "Pending approval" },
          { key: "approved", label: "Approved" },
          { key: "all", label: "All" },
        ].map((f) => (
          <Link
            key={f.key}
            href={`/admin/reviews?status=${f.key}`}
            className={`px-3 py-1.5 rounded-lg border font-medium ${
              (status ?? "pending") === f.key
                ? "bg-blue text-white border-blue"
                : "border-line text-muted bg-white hover:bg-background"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <table className="w-full text-sm border border-line rounded-lg overflow-hidden">
        <thead className="bg-blue-tint text-left">
          <tr>
            <th className="p-3">Product</th>
            <th className="p-3">Customer</th>
            <th className="p-3">Rating</th>
            <th className="p-3">Review</th>
            <th className="p-3">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r.id} className="border-t border-line align-top">
              <td className="p-3 font-medium text-ink">{r.product.name}</td>
              <td className="p-3">{r.user.name ?? r.user.email}</td>
              <td className="p-3 text-accent-amber whitespace-nowrap">
                {"★".repeat(r.rating)}
                {"☆".repeat(5 - r.rating)}
              </td>
              <td className="p-3 text-muted max-w-xs">
                {r.body ?? <span className="italic">No written comment</span>}
                {r.adminResponse && (
                  <div className="mt-1.5 text-xs text-blue">Response: {r.adminResponse}</div>
                )}
              </td>
              <td className="p-3">
                <Badge tone={r.approved ? "green" : "amber"}>{r.approved ? "Approved" : "Pending"}</Badge>
              </td>
              <td className="p-3">
                <ReviewActions reviewId={r.id} approved={r.approved} adminResponse={r.adminResponse} />
              </td>
            </tr>
          ))}
          {reviews.length === 0 && (
            <tr>
              <td colSpan={6} className="p-3 text-muted">
                No reviews found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
