"use client" 

import { useState, useEffect } from "react";
import { Package, Clock, CheckCircle2, ChevronRight, ShieldCheck, Loader2, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PurchasesPage() {
  const router = useRouter();
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrders() {
      const res = await fetch("/api/orders/my-purchases");
      if (res.ok) setPurchases(await res.json());
      setLoading(false);
    }
    loadOrders();
  }, []);

  const handleReleaseFunds = async (orderId: string) => {
    setProcessingId(orderId);
    try {
      const res = await fetch("/api/orders/release", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      if (res.ok) {
        alert("Entrega confirmada! Dinheiro liberado para o vendedor.");
        setPurchases(prev => prev.map(p => p.id === orderId ? { ...p, status: "COMPLETED" } : p));
      }
    } catch (error) {
      alert("Erro ao confirmar entrega.");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#050505] pt-32 text-center text-white"><Loader2 className="animate-spin mx-auto text-violet-500 mb-4"/> Carregando...</div>;

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 px-6 pb-20 font-sans">
      <div className="container mx-auto max-w-5xl">
        <h1 className="text-4xl font-black mb-2 tracking-tight">Minhas Compras</h1>
        <p className="text-gray-500 text-sm mb-10">Libere o pagamento apenas após testar a conta/item. Acesse o chat para falar com o vendedor.</p>

        {purchases.length === 0 ? (
          <div className="text-center py-32 bg-[#0f0f0f] border border-white/5 rounded-3xl">
            <Package size={48} className="mx-auto text-gray-700 mb-4" />
            <h3 className="text-xl font-bold">Nenhuma compra ainda</h3>
            <Link href="/" className="text-violet-500 text-sm hover:underline mt-2 inline-block">Explorar Marketplace</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {purchases.map((order) => (
              <div key={order.id} className="bg-[#0f0f0f] border border-white/5 hover:border-white/10 transition-colors p-6 rounded-3xl flex flex-col md:flex-row items-center gap-6">
                
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-black border border-white/5">
                  <img src={order.product?.image} className="w-full h-full object-cover" alt="Produto" />
                </div>

                <div className="flex-1 w-full">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg line-clamp-1">{order.productTitle}</h3>
                    <span className="font-black text-lg text-white">R$ {order.amount.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-4 font-mono">Pedido: {order.id.substring(0,8)}</p>
                  
                  <div className="flex items-center gap-2">
                    {order.status === "PENDING" && <span className="flex items-center gap-1 bg-yellow-500/10 text-yellow-500 text-[10px] px-2 py-1 rounded font-black uppercase"><Clock size={12}/> Aguardando Pagamento</span>}
                    {order.status === "PAID" && <span className="flex items-center gap-1 bg-blue-500/10 text-blue-500 text-[10px] px-2 py-1 rounded font-black uppercase"><Package size={12}/> Aguardando Entrega</span>}
                    {order.status === "COMPLETED" && <span className="flex items-center gap-1 bg-green-500/10 text-green-500 text-[10px] px-2 py-1 rounded font-black uppercase"><CheckCircle2 size={12}/> Finalizado</span>}
                  </div>
                </div>

                <div className="shrink-0 w-full md:w-auto mt-4 md:mt-0 flex flex-col gap-2">
                  {/* AQUI ESTÁ A LIGAÇÃO REAL COM O CHAT */}
                  <Link 
                    href={`/chat/${order.id}`}
                    className="w-full md:w-auto bg-violet-600/10 hover:bg-violet-600/20 text-violet-400 border border-violet-500/20 px-6 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    <MessageSquare size={14} /> Acessar Chat
                  </Link>
                  
                  {/* BOTÃO MÁGICO DO ESCROW */}
                  {order.status === "PAID" && (
                    <button 
                      onClick={() => handleReleaseFunds(order.id)}
                      disabled={processingId === order.id}
                      className="w-full md:w-auto bg-green-500 hover:bg-green-400 text-black px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-green-500/20"
                    >
                      {processingId === order.id ? <Loader2 className="animate-spin" size={14}/> : <><ShieldCheck size={14}/> Recebi o Produto</>}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}