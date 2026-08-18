import Link from "next/link";

export function Pagination({
  basePath,
  searchParams,
  page,
  totalPages,
}: {
  basePath: string;
  searchParams: URLSearchParams;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  function hrefFor(targetPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (targetPage <= 1) params.delete("page");
    else params.set("page", targetPage.toString());
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  return (
    <div className="flex items-center justify-center gap-3 mt-6 text-sm">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className="px-3 py-1.5 border border-line rounded-lg text-ink hover:bg-blue-tint">
          Previous
        </Link>
      ) : (
        <span className="px-3 py-1.5 border border-line rounded-lg text-muted opacity-50">Previous</span>
      )}
      <span className="text-muted">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className="px-3 py-1.5 border border-line rounded-lg text-ink hover:bg-blue-tint">
          Next
        </Link>
      ) : (
        <span className="px-3 py-1.5 border border-line rounded-lg text-muted opacity-50">Next</span>
      )}
    </div>
  );
}
