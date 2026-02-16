import { db } from "../../../lib/db";
import { notFound } from "next/navigation";
import { 
  ShieldCheck, Star, ShoppingBag, Calendar, 
  ArrowLeft, CheckCircle2, Award, Zap, Globe 
} from "lucide-react";
import Link from "next/link";
import ProfileProductCard from "../../../components/ProfileProductCard";

export default async function PublicProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // 1. Busca o vendedor, seus produtos e conta suas vendas concluídas
  const user = await db.user.findUnique({
    where: { id },
    include: {
      products: {
        where: { sold: false }, // Mostra apenas o que não foi vendido
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!user) return notFound();

  // 2. Estatística de Vendas Reais (Pedidos pagos ou completados)
  const salesCount = await db.order.count({
    where: { 
      product: { sellerId: id },
      status: { not: "PENDING" }
    }
  });

  const memberSince = new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'long', year: 'numeric'
  });

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-violet-500/30 pb-20">
      
      {/* Background Ambient FX */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-violet-600/5 blur-[120px] pointer-events-none"></div>

      <main className="container mx-auto px-6 pt-32 max-w-6xl relative z-10">
        
        {/* Navigation */}
        <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-10 text-xs font-black uppercase tracking-[0.2em] group">
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> Back to Marketplace
        </Link>

        {/* HEADER SECTION: Vibe de "Store Front" */}
        <div className="bg-[#0f0f0f] border border-white/10 rounded-[40px] p-8 md:p-12 shadow-2xl relative overflow-hidden mb-12">
          <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-violet-600/10 blur-[100px] rounded-full"></div>
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-10">
            {/* Avatar Grande */}
            <div className="relative shrink-0">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 p-[3px] shadow-[0_0_50px_rgba(124,58,237,0.3)]">
                <img 
                  src={user.image || "https://github.com/shadcn.png"} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover border-8 border-[#0f0f0f]" 
                  alt="Seller Avatar" 
                />
              </div>
              <div className="absolute bottom-2 right-2 bg-green-500 w-8 h-8 rounded-full border-4 border-[#0f0f0f] flex items-center justify-center shadow-lg">
                <CheckCircle2 size={16} className="text-black fill-black"/>
              </div>
            </div>

            {/* Info do Vendedor */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white">
                  {user.name || "Unknown Seller"}
                </h1>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-[10px] font-black uppercase tracking-widest mx-auto md:mx-0">
                  <ShieldCheck size={12}/> Verified Identity
                </div>
              </div>

              <div className="flex flex-wrap justify-center md:justify-start gap-6 text-sm text-gray-400 mb-8">
                <div className="flex items-center gap-2">
                  <Star className="text-yellow-500 fill-yellow-500" size={16} />
                  <span className="text-white font-bold">5.0</span> (Outstanding)
                </div>
                <div className="flex items-center gap-2">
                  <ShoppingBag className="text-violet-400" size={16} />
                  <span className="text-white font-bold">{salesCount}</span> Sales
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  Joined <span className="text-gray-200 font-medium">{memberSince}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                 <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center gap-3">
                    <Zap className="text-yellow-500" size={20}/>
                    <div>
                      <p className="text-[9px] font-black text-gray-500 uppercase">Speed</p>
                      <p className="text-xs font-bold text-white">Fast Delivery</p>
                    </div>
                 </div>
                 <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center gap-3">
                    <Award className="text-blue-400" size={20}/>
                    <div>
                      <p className="text-[9px] font-black text-gray-500 uppercase">Trust</p>
                      <p className="text-xs font-bold text-white">Level 4 Seller</p>
                    </div>
                 </div>
                 <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center gap-3">
                    <Globe className="text-green-400" size={20}/>
                    <div>
                      <p className="text-[9px] font-black text-gray-500 uppercase">Region</p>
                      <p className="text-xs font-bold text-white">Worldwide</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* LISTINGS SECTION */}
        <div className="space-y-8">
          <div className="flex items-end justify-between border-b border-white/5 pb-6">
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">Active Listings</h2>
              <p className="text-gray-500 text-sm mt-1">Available items from this seller's inventory.</p>
            </div>
            <div className="text-[10px] font-black text-gray-400 uppercase bg-white/5 px-4 py-2 rounded-lg border border-white/5">
              {user.products.length} Items Found
            </div>
          </div>

          {user.products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {user.products.map((product) => (
                <ProfileProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-[#0f0f0f] border border-white/5 rounded-[32px]">
              <ShoppingBag size={48} className="mx-auto text-gray-700 mb-4" />
              <h3 className="text-xl font-bold">No active listings</h3>
              <p className="text-gray-500 text-sm mt-2">This seller doesn't have any items for sale right now.</p>
            </div>
          )}
        </div>

      </main>

      {/* Trust Badge Footer */}
      <footer className="mt-20 py-10 border-t border-white/5 flex flex-col items-center">
         <div className="flex items-center gap-2 text-violet-400 font-black text-[10px] uppercase tracking-[0.3em]">
            <ShieldCheck size={14}/> Secure Marketplace
         </div>
         <p className="text-gray-600 text-[10px] mt-4 uppercase font-medium">BloxMarket © 2026 - International Trade Standard</p>
      </footer>
    </div>
  );
}