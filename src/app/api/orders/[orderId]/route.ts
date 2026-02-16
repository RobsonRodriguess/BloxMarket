import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        product: true,
        variant: true,
      },
    });

    if (!order) {
      return new NextResponse("Pedido não encontrado", { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    return new NextResponse("Erro interno", { status: 500 });
  }
}