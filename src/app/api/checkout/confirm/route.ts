import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();

    // Atualiza o status para PAID (Pago) no banco
    await db.order.update({
      where: { id: orderId },
      data: { status: "PAID" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return new NextResponse("Erro ao confirmar", { status: 500 });
  }
}