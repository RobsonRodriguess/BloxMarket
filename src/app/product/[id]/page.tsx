import { db } from "../../../lib/db";
import { notFound } from "next/navigation";
import ProductView from "./ProductView";

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Busca o produto no banco
  const product = await db.product.findUnique({
    where: { id },
    include: {
      images: true,
      variants: true,
      seller: {
        select: { name: true, image: true, createdAt: true }
      }
    }
  });

  // Se o ID não existir no banco, ele cai no 404
  if (!product) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Aqui ele chama o seu ProductView que já está na mesma pasta */}
      <ProductView product={product} />
    </div>
  );
}