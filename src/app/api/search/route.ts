import { NextResponse } from "next/server";
import { searchProducts, autocompleteProducts } from "@/lib/search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const autocomplete = searchParams.get("autocomplete") === "true";

  if (q.length < 2) {
    return NextResponse.json([]);
  }

  const results = autocomplete ? await autocompleteProducts(q) : await searchProducts(q);
  return NextResponse.json(results);
}
