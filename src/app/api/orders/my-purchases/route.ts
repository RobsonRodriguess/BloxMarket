import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "../../../../lib/db";

export async function GET() {
  try {
    const session = await getServerSession();
    
    // Se não estiver logado, retorna vazio para não dar crash
    if (!session?.user?.email) {
      return NextResponse.json([]);
    }

    // Busca todas as compras do usuário logado
    const purchases = await db.order.findMany({
      where: { buyer: { email: session.user.email } },
      include: { product: true },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(purchases);
  } catch (error) {
    console.error("ERRO MY PURCHASES:", error);
    return new NextResponse("Erro ao buscar compras", { status: 500 });
  }
}