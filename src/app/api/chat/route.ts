import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "../../../lib/db";

// BUSCAR MENSAGENS
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("orderId");
  
  if (!orderId) return new NextResponse("Falta orderId", { status: 400 });

  const messages = await db.message.findMany({
    where: { orderId },
    include: { sender: true }, // Puxa os dados (foto/nome) de quem enviou
    orderBy: { createdAt: "asc" }
  });

  return NextResponse.json(messages);
}

// ENVIAR MENSAGEM
export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session?.user?.email) return new NextResponse("Não autorizado", { status: 401 });

  const { text, orderId } = await req.json();

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return new NextResponse("Usuário não encontrado", { status: 404 });

  const message = await db.message.create({
    data: { text, orderId, senderId: user.id }
  });

  return NextResponse.json(message);
}