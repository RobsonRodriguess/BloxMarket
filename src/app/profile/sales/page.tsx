import { db } from "../../../lib/db";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Store, Clock, CheckCircle2, MessageSquare, Package, User, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default async function SalesPage() {
  const session = await getServerSession();
  
  // Proteção de rota: se não estiver logado, manda pro login
  if (!session?.user?.email) redirect("/login");

  // Busca Mágica do Prisma: Pega os pedidos onde o DONO do produto é o usuário logado
  const sales = await db.order.findMany({
    where: { 
      product: { 
        seller: { email: session.user.email } 
      } 
    },
    include: { 
      product: true,
      buyer: true // Trazemos os dados de quem comprou
    },
    orderBy: { createdAt: 'desc' }
  });

  // Calcula o total que o vendedor já tem garantido/retido (Apenas PAID ou COMPLETED)
  const totalSalesValue = sales
    .filter(sale => sale.status !== "PENDING")
    .reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-24 px-6 pb-20 font-sans">
      <div className="container mx-auto max-w-5xl">
        
        {/* Header do Painel */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black mb-2 tracking-tight flex items-center gap-3">
              <Store className="text-violet-500" size={36} /> Minhas Vendas
            </h1>
            <p className="text-gray-500 text-sm">Gerencie seus pedidos, atenda seus clientes e veja seus ganhos.</p>
          </div>
          
          <div className="bg-[#0f0f0f] border border-white/5 p-4 rounded-2xl flex items-center gap-4 shadow-lg min-w-[250px]">
            <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/20">
              <ShieldCheck className="text-green-500" size={24} />
            </div>
            <div>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Total Vendido</p>
              <p className="text-2xl font-black text-white tracking-tighter">R$ {totalSalesValue.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Lista de Vendas */}
        {sales.length === 0 ? (
          <div className="text-center py-32 bg-[#0f0f0f] border border-white/5 rounded-3xl">
            <Store size={48} className="mx-auto text-gray-700 mb-4" />
            <h3 className="text-xl font-bold">Você ainda não fez nenhuma venda.</h3>
            <p className="text-gray-500 text-sm mt-2">Seus anúncios ativos aparecerão aqui quando forem comprados.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sales.map((order) => (
              <div key={order.id} className="bg-[#0f0f0f] border border-white/5 hover:border-white/10 transition-colors p-6 rounded-3xl flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
                
                {/* Efeito visual se a venda estiver concluída */}
                {order.status === "COMPLETED" && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
                )}
                
                {/* Foto do Produto */}
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-black border border-white/5">
                  <img src={order.product?.image} className="w-full h-full object-cover" alt="Produto" />
                </div>

                {/* Dados da Venda */}
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg line-clamp-1">{order.productTitle}</h3>
                    <span className="font-black text-lg text-green-400">+ R$ {order.amount.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <p className="text-xs text-gray-500 font-mono">ID: {order.id.substring(0,8)}</p>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                      <User size={12} className="text-violet-400"/> {order.buyer.name || "Cliente"}
                    </div>
                  </div>
                  
                  {/* Status da Venda */}
                  <div className="flex items-center gap-2">
                    {order.status === "PENDING" && (
                      <span className="flex items-center gap-1 bg-yellow-500/10 text-yellow-500 text-[10px] px-2 py-1 rounded font-black uppercase border border-yellow-500/20">
                        <Clock size={12}/> Aguardando Pagamento
                      </span>
                    )}
                    {order.status === "PAID" && (
                      <span className="flex items-center gap-1 bg-blue-500/10 text-blue-500 text-[10px] px-2 py-1 rounded font-black uppercase border border-blue-500/20 animate-pulse">
                        <Package size={12}/> Aguardando Seu Envio
                      </span>
                    )}
                    {order.status === "COMPLETED" && (
                      <span className="flex items-center gap-1 bg-green-500/10 text-green-500 text-[10px] px-2 py-1 rounded font-black uppercase border border-green-500/20">
                        <CheckCircle2 size={12}/> Saldo Liberado
                      </span>
                    )}
                  </div>
                </div>

                {/* Botão de Ação */}
                <div className="shrink-0 w-full md:w-auto mt-4 md:mt-0 flex flex-col gap-2">
                  <Link 
                    href={`/chat/${order.id}`}
                    className={`w-full md:w-auto px-6 py-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
                      order.status === "PAID" 
                        ? "bg-violet-600 hover:bg-violet-500 text-white shadow-violet-500/20" 
                        : "bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10"
                    }`}
                  >
                    <MessageSquare size={16} /> 
                    {order.status === "PAID" ? "Entregar Pedido" : "Ver Chat"}
                  </Link>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}