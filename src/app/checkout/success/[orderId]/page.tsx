import { db } from "../../../../lib/db";
import { notFound } from "next/navigation";
import { CheckCircle2, MessageSquare, Package, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default async function SuccessPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { product: true }
  });

  if (!order) return notFound();

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-[#0f0f0f] border border-white/10 rounded-[40px] p-8 text-center shadow-2xl relative overflow-hidden">
        
        {/* Efeito de brilho no fundo */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200px] h-[200px] bg-green-500/20 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20">
          <CheckCircle2 size={50} className="text-green-500" />
        </div>

        <h1 className="text-3xl font-black mb-2 tracking-tight">Pagamento Aprovado!</h1>
        <p className="text-gray-400 text-sm mb-8">
          Seu pedido <strong>#{order.id.substring(0, 8)}</strong> foi processado com sucesso. O vendedor já foi notificado.
        </p>

        <div className="bg-black/50 border border-white/5 rounded-3xl p-4 flex items-center gap-4 mb-8 text-left">
          <img src={order.product?.image} className="w-16 h-16 rounded-xl object-cover border border-white/10" />
          <div>
            <h3 className="font-bold text-sm line-clamp-1">{order.product?.title}</h3>
            <p className="text-[10px] text-violet-400 font-black uppercase mt-1">
              R$ {order.amount.toFixed(2)} • {order.variantTitle || "Padrão"}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <Link 
            href={`/chat/${order.id}`} // Rota do chat que vamos criar depois
            className="w-full bg-violet-600 hover:bg-violet-500 text-white py-4 rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-500/20"
          >
            <MessageSquare size={18} /> Ir para o Chat com o Vendedor
          </Link>

          <Link 
            href="/profile/purchases"
            className="w-full bg-white/5 hover:bg-white/10 text-gray-300 py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            <Package size={18} /> Ver Meus Pedidos
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-gray-500">
          <ShieldCheck size={16} className="text-green-500" />
          <span className="text-[10px] uppercase font-black tracking-widest">Pagamento Protegido (Escrow)</span>
        </div>
      </div>
    </div>
  );
}