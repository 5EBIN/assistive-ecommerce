import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatNpr } from "@/lib/format";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { orderId } = await searchParams;
  if (!orderId) redirect("/");

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true, variant: true } }, delivery: true },
  });

  if (!order || order.userId !== user.id) notFound();

  return (
    <main className="max-w-2xl mx-auto px-4 py-10 text-center">
      <div className="text-5xl mb-4">✅</div>
      <h1 className="text-2xl font-bold text-ink mb-2">Order placed</h1>
      <p className="text-muted mb-6">
        Order #{order.id.slice(0, 8).toUpperCase()} — status: <strong>Pending payment</strong>. connectIPS payment
        is coming in the next step.
      </p>
      <div className="bg-white border border-line rounded-lg p-4 text-left mb-6">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm py-1.5 border-b border-line last:border-b-0">
            <span>
              {item.product.name} {item.variant ? `(${item.variant.label})` : ""} × {item.qty}
            </span>
            <span>Rs. {formatNpr(item.unitPriceNpr * item.qty)}</span>
          </div>
        ))}
        <div className="flex justify-between font-bold text-sm pt-2 mt-2">
          <span>Total</span>
          <span>Rs. {formatNpr(order.totalNpr)}</span>
        </div>
      </div>
      {order.delivery && (
        <div className="bg-blue-tint border border-[#cfe0f2] rounded-lg p-4 text-left text-sm mb-6">
          <strong className="block mb-1">Delivery requested</strong>
          <p>{order.delivery.address}</p>
          <p>
            {order.delivery.contactName} · {order.delivery.contactPhone}
          </p>
          {order.delivery.instructions && <p className="text-muted mt-1">{order.delivery.instructions}</p>}
        </div>
      )}
      <Link href="/" className="bg-blue text-white rounded-lg px-5 py-2.5 font-semibold inline-block">
        Continue shopping
      </Link>
    </main>
  );
}
