import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { db } from "../../lib/db" // Caminho corrigido: sobe 2 níveis (app -> src)
import Link from "next/link"
import { 
  LogOut, 
  Plus, 
  ShieldCheck, 
  Wallet, 
  PackageOpen, 
  LayoutDashboard, 
  TrendingUp, 
  CreditCard, 
  Settings 
} from "lucide-react"
import ProfileProductCard from "../../components/ProfileProductCard"

export default async function ProfilePage() {
  const session = await getServerSession()

  // 1. Segurança: Se não tiver sessão, manda pro login
  if (!session?.user?.email) {
    redirect("/login")
  }

  // 2. Busca dados: Traz o usuário e os produtos dele (ordenados por mais recente)
  const userData = await db.user.findUnique({
    where: { email: session.user.email },
    include: { 
      products: {
        orderBy: { createdAt: 'desc' }
      } 
    }
  })

  // 3. Contingência: Se o usuário não existir no banco (raro)
  if (!userData) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-violet-600 rounded-full mb-4"></div>
          <p>Loading Profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-violet-500/30 pb-20">
      
      {/* Background Glow Effects */}
      <div className="fixed top-0 left-0 w-[500px] h-[500px] bg-violet-600/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Navbar Minimalista */}
      <nav className="border-b border-white/5 bg-[#050505]/80 backdrop-blur-xl sticky top-0 z-50 h-20">
        <div className="container mx-auto px-6 h-full flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold tracking-tighter hover:opacity-80 transition-opacity">
            Blox<span className="text-violet-500">Market</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Online
            </div>
            <Link href="/api/auth/signout" className="group flex items-center gap-2 text-red-500/80 hover:text-red-400 font-bold text-sm bg-red-500/10 hover:bg-red-500/20 px-4 py-2 rounded-xl transition-all">
              <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" /> 
              <span className="hidden sm:inline">Logout</span>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-10 relative z-10">
        
        {/* HEADER DO PERFIL (Grid Responsivo) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          
          {/* COLUNA 1: INFO PESSOAL (4 colunas) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#0f0f0f] border border-white/10 rounded-[32px] p-8 flex flex-col items-center text-center relative overflow-hidden group hover:border-violet-500/30 transition-colors">
              <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-violet-600/10 to-transparent"></div>
              
              <div className="relative mb-4">
                <img 
                  src={userData.image || "https://github.com/shadcn.png"} 
                  className="w-28 h-28 rounded-full border-4 border-[#1a1a1a] shadow-2xl group-hover:scale-105 transition-transform duration-500 object-cover" 
                  alt="Avatar"
                />
                <div className="absolute bottom-1 right-1 bg-green-500 w-6 h-6 rounded-full border-4 border-[#0f0f0f] flex items-center justify-center">
                   <ShieldCheck size={12} className="text-black fill-black"/>
                </div>
              </div>
              
              <h2 className="text-2xl font-black text-white mb-1">{userData.name}</h2>
              <p className="text-gray-500 text-sm mb-6 font-medium">{userData.email}</p>
              
              <div className="flex items-center gap-2 px-4 py-1.5 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-[10px] font-black uppercase tracking-widest">
                Verified Seller
              </div>
            </div>
          </div>

          {/* COLUNA 2: ESTATÍSTICAS & CARTEIRA (8 colunas) */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Card de Carteira Principal */}
            <div className="md:col-span-2 bg-gradient-to-br from-violet-900 to-[#0f0f0f] border border-white/10 rounded-[32px] p-8 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/20 blur-[80px] rounded-full pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
                    <Wallet className="text-white" size={24} />
                  </div>
                  <CreditCard className="text-white/20" size={40} />
                </div>
                
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Total Balance</p>
                  <div className="text-5xl font-black text-white tracking-tight mb-6">
                    $ {userData.balance.toFixed(2)}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button className="bg-white text-black px-6 py-3 rounded-xl font-bold text-sm hover:scale-105 transition-transform shadow-lg shadow-white/10">
                    Add Funds
                  </button>
                  <button className="bg-white/5 border border-white/10 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-white/10 transition-colors backdrop-blur-md">
                    Withdraw
                  </button>
                </div>
              </div>
            </div>

            {/* Mini Stats 1 */}
            <div className="bg-[#0f0f0f] border border-white/10 rounded-[24px] p-6 flex items-center gap-4">
              <div className="p-3 bg-green-500/10 rounded-2xl text-green-500">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-[10px] font-bold uppercase">Total Sales</p>
                <p className="text-2xl font-bold text-white">$ 0.00</p>
              </div>
            </div>

            {/* Mini Stats 2 */}
            <div className="bg-[#0f0f0f] border border-white/10 rounded-[24px] p-6 flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
                <LayoutDashboard size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-[10px] font-bold uppercase">Active Listings</p>
                <p className="text-2xl font-bold text-white">{userData.products.length}</p>
              </div>
            </div>

          </div>
        </div>

        {/* SEÇÃO DE INVENTÁRIO */}
        <div className="mt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b border-white/5 pb-6">
            <div>
              <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                <PackageOpen className="text-violet-500" /> My Inventory
              </h2>
              <p className="text-gray-500 text-sm mt-2">Manage your active products and game accounts.</p>
            </div>
            
            <Link href="/sell" className="group bg-white text-black pl-5 pr-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 hover:bg-violet-50 transition-all shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)]">
              <div className="bg-black text-white p-1 rounded-full group-hover:rotate-90 transition-transform">
                <Plus size={14}/>
              </div>
              Create New Listing
            </Link>
          </div>

          {/* GRID DE CARDS */}
          {userData.products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {userData.products.map((product) => (
                // Importamos o componente Card que criamos antes
                <ProfileProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            // ESTADO VAZIO (EMPTY STATE)
            <div className="border-2 border-dashed border-white/5 bg-white/[0.02] rounded-[32px] py-24 flex flex-col items-center justify-center text-center group hover:border-white/10 transition-colors">
              <div className="bg-[#1a1a1a] p-6 rounded-full mb-6 group-hover:scale-110 transition-transform duration-500">
                <PackageOpen size={40} className="text-gray-600 group-hover:text-violet-500 transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Your inventory is empty</h3>
              <p className="text-gray-500 max-w-xs mx-auto mb-8 text-sm">
                You haven't listed any items yet. Start selling your accounts or fruits today.
              </p>
              <Link href="/sell" className="text-violet-400 font-bold hover:text-white transition-colors text-sm uppercase tracking-widest border-b border-violet-500/30 hover:border-white pb-1">
                Start Selling Now
              </Link>
            </div>
          )}
        </div>

      </main>
    </div>
  )
}