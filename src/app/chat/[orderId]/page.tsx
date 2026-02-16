import { db } from "../../../lib/db";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import ChatClient from "./ChatClient";

export default async function ChatPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const session = await getServerSession();

  if (!session?.user?.email) return redirect("/login");

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { product: { include: { seller: true } }, buyer: true }
  });

  if (!order) return notFound();
  
  if (order.status === "PENDING") {
    return redirect(`/checkout/pay/${order.id}`);
  }

  return <ChatClient order={order} currentUserEmail={session.user.email} />;
}