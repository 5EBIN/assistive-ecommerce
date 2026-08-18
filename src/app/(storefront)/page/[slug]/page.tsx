import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function StaticPageView({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await prisma.staticPage.findUnique({ where: { slug } });
  if (!page) notFound();

  return (
    <main className="max-w-[800px] mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-ink mb-6">{page.title}</h1>
      <div className="prose prose-sm max-w-none text-ink whitespace-pre-wrap">{page.body}</div>
    </main>
  );
}
