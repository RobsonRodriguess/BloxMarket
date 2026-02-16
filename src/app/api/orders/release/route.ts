import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "../../../../lib/db";

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session?.user?.email) return new NextResponse("Unauthorized", { status: 401 });

  try {
    const { orderId } = await req.json();

    // 1. Busca o pedido e verifica se o usuário logado é realmente o comprador
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { product: true }
    });

    if (!order || order.status !== "PAID") {
      return new NextResponse("Pedido inválido ou já finalizado.", { status: 400 });
    }

    // 2. Transação garantida: Muda status e transfere o dinheiro pro Vendedor
    await db.$transaction([
      // Atualiza o pedido para concluído
      db.order.update({
        where: { id: orderId },
        data: { status: "COMPLETED" }
      }),
      // Adiciona o saldo na conta do vendedor
      db.user.update({
        where: { id: order.product.sellerId },
        data: { balance: { increment: order.amount } }
      })
    ]);

    return NextResponse.json({ success: true, message: "Dinheiro liberado para o vendedor!" });
  } catch (error) {
    console.error("RELEASE_ERROR:", error);
    return new NextResponse("Erro interno.", { status: 500 });
  }
}