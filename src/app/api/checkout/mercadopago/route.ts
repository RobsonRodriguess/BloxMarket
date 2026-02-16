import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";
import { Pix } from "../../../../lib/pix";

export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();

    const order = await db.order.findUnique({
      where: { id: orderId }
    });

    if (!order) return new NextResponse("Pedido não encontrado", { status: 404 });

    // GERADOR DE PIX MATEMÁTICO (À PROVA DE FALHAS)
    const chavePixReal = "robsonrodrigues220105@gmail.com"; // <-- SUA CHAVE AQUI
    
    // Dentro de src/app/api/checkout/mercadopago/route.ts
    const pix = new Pix(
      chavePixReal, 
      `PGT ${order.id.substring(0, 4)}`, 
      "BloxMarket", // <-- AQUI! Trocamos seu nome pelo nome da Loja
      "Brasilia", 
      order.id.replace(/[^a-zA-Z0-9]/g, '').substring(0, 20),
      order.amount
    );

    return NextResponse.json({ 
      qrCode: pix.getPayload(),
      qrCodeBase64: null // O Frontend vai desenhar o SVG perfeitamente
    });

  } catch (error) {
    console.error("ERRO GERADOR PIX:", error);
    return new NextResponse("Erro interno", { status: 500 });
  }
}