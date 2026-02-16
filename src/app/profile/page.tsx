import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { db } from "../../lib/db"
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
  Settings,
  ShoppingBag,
  Store,
  ChevronRight
} from "lucide-react"
import ProfileProductCard from "../../components/ProfileProductCard"

export default async function ProfilePage() {
  const session = await getServerSession()

  // 1. Security: Redirect to login if no session is found
  if (!session?.user?.email) {
    redirect("/login")
  }

  // 2. Data Fetching: User profile, inventory, and purchase count
  const userData = await db.user.findUnique({
    where: { email: session.user.email },
    include: { 
      products: {
        orderBy: { createdAt: 'desc' }
      },
      _count: {
        select: { purchases: true } 
      }
    }
  })

  if (!userData) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-violet-600 rounded-full mb-4"></div>
          <p className="font-bold tracking-widest uppercase text-xs">Loading Profile...</p>
        </div>
      </div>
    )
  }

  // 3. Sales Analytics (Real-time data from DB)
  const completedSales = await db.order.findMany({
    where: { 
      product: { sellerId: userData.id },
      status: { not: "PENDING" } 
    }
  });
  
  const totalSalesCount = completedSales.length;
  const totalSalesValue = completedSales.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-violet-500/30 pb-20">
      
      {/* Background Glow Effects */}
      <div className="fixed top-0 left-0 w-[500px] h-[500px] bg-violet-600/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Modern Navbar */}
      <nav className="border-b border-white/5 bg-[#050505]/80 backdrop-blur-xl sticky top-0 z-50 h-20">
        <div className="container mx-auto px-6 h-full flex justify-between items-center">
          <Link href="/" className="text-2xl font-black tracking-tighter hover:opacity-80 transition-opacity">
            Blox<span className="text-violet-500">Market</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest bg-white/5 border border-white/5 px-4 py-2 rounded-full shadow-inner">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              System Online
            </div>
            {/* O botão de Sair foi removido daqui conforme solicitado na imagem 9a09fb.png */}
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-10 relative z-10 max-w-6xl">
        
        {/* PROFILE HEADER & STATS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          
          {/* PERSONAL INFO CARD */}
          <div className="lg:col-span-4 space-y-6 flex flex-col">
            <div className="bg-[#0f0f0f] border border-white/10 rounded-[32px] p-8 flex flex-col items-center text-center relative overflow-hidden group hover:border-violet-500/30 transition-colors shadow-2xl flex-1">
              <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-violet-600/10 to-transparent"></div>
              
              <div className="relative mb-6 mt-4">
                <img 
                  src={userData.image || "https://github.com/shadcn.png"} 
                  referrerPolicy="no-referrer"
                  className="w-28 h-28 rounded-full border-4 border-[#1a1a1a] shadow-[0_0_30px_rgba(124,58,237,0.2)] group-hover:scale-105 transition-transform duration-500 object-cover relative z-10" 
                  alt="Avatar"
                />
                <div className="absolute bottom-1 right-1 bg-green-500 w-7 h-7 rounded-full border-4 border-[#0f0f0f] flex items-center justify-center z-20">
                   <ShieldCheck size={14} className="text-black fill-black"/>
                </div>
              </div>
              
              <h2 className="text-2xl font-black text-white mb-1 truncate w-full">{userData.name || "User"}</h2>
              <p className="text-gray-500 text-xs mb-6 font-mono">{userData.email}</p>
              
              <div className="flex items-center gap-2 px-4 py-1.5 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-[10px] font-black uppercase tracking-widest mb-6">
                Verified Seller
              </div>

              <button className="w-full bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 mt-auto">
                <Settings size={16}/> Profile Settings
              </button>
            </div>
          </div>

          {/* WALLET & REVENUE CARDS */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Main Balance Card */}
            <div className="md:col-span-2 bg-gradient-to-br from-violet-900 to-[#0f0f0f] border border-white/10 rounded-[32px] p-8 relative overflow-hidden shadow-2xl group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/20 blur-[80px] rounded-full pointer-events-none group-hover:bg-violet-500/30 transition-colors duration-700"></div>
              
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md shadow-inner">
                    <Wallet className="text-white" size={24} />
                  </div>
                  <CreditCard className="text-white/20" size={40} />
                </div>
                
                <div className="mb-6">
                  <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Available Balance</p>
                  <div className="text-5xl md:text-6xl font-black text-white tracking-tighter drop-shadow-lg">
                    $ {userData.balance.toFixed(2)}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button className="bg-white text-black px-8 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                    Add Funds
                  </button>
                  <button className="bg-black/50 border border-white/10 text-white px-8 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider hover:bg-white/10 transition-colors backdrop-blur-md">
                    Withdraw
                  </button>
                </div>
              </div>
            </div>

            {/* Total Revenue */}
            <div className="bg-[#0f0f0f] border border-white/10 rounded-[24px] p-6 flex items-center gap-4 shadow-lg hover:border-white/20 transition-colors">
              <div className="p-4 bg-green-500/10 rounded-2xl text-green-500 border border-green-500/20">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Total Revenue</p>
                <p className="text-2xl font-black text-white">$ {totalSalesValue.toFixed(2)}</p>
              </div>
            </div>

            {/* Active Listings */}
            <div className="bg-[#0f0f0f] border border-white/10 rounded-[24px] p-6 flex items-center gap-4 shadow-lg hover:border-white/20 transition-colors">
              <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-500 border border-blue-500/20">
                <LayoutDashboard size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Active Listings</p>
                <p className="text-2xl font-black text-white">{userData.products.length}</p>
              </div>
            </div>

          </div>
        </div>

        {/* QUICK NAVIGATION (PURCHASES & SALES) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          
          {/* PURCHASES CARD */}
          <Link href="/profile/purchases" className="group bg-gradient-to-br from-[#0a0a0a] to-[#0f0f0f] border border-white/5 hover:border-violet-500/50 rounded-[32px] p-8 transition-all hover:shadow-[0_0_30px_rgba(124,58,237,0.1)] hover:-translate-y-1">
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-violet-500/10 rounded-2xl flex items-center justify-center border border-violet-500/20 group-hover:bg-violet-500/20 transition-colors">
                <ShoppingBag className="text-violet-400" size={28} />
              </div>
              <ChevronRight className="text-gray-600 group-hover:text-violet-400 transition-colors" size={24} />
            </div>
            <h2 className="text-2xl font-black mb-2">My Purchases</h2>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">Access the items you have bought, contact sellers, and release pending escrow payments.</p>
            <div className="border-t border-white/5 pt-6 mt-auto inline-flex">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                {userData._count.purchases} Orders Placed
              </span>
            </div>
          </Link>

          {/* SALES PANEL CARD */}
          <Link href="/profile/sales" className="group bg-gradient-to-br from-[#0a0a0a] to-[#0f0f0f] border border-white/5 hover:border-green-500/50 rounded-[32px] p-8 transition-all hover:shadow-[0_0_30px_rgba(34,197,94,0.1)] hover:-translate-y-1">
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-green-500/10 rounded-2xl flex items-center justify-center border border-green-500/20 group-hover:bg-green-500/20 transition-colors">
                <Store className="text-green-400" size={28} />
              </div>
              <ChevronRight className="text-gray-600 group-hover:text-green-400 transition-colors" size={24} />
            </div>
            <h2 className="text-2xl font-black mb-2">Sales Dashboard</h2>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">Manage your listings, deliver products to customers, and track your mythical profits.</p>
            <div className="border-t border-white/5 pt-6 mt-auto inline-flex">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                {totalSalesCount} Sales Completed
              </span>
            </div>
          </Link>

        </div>

        {/* INVENTORY SECTION */}
        <div className="bg-[#0f0f0f] border border-white/10 rounded-[32px] p-8 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border-b border-white/5 pb-6">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-3">
                <PackageOpen className="text-violet-500" /> My Inventory
              </h2>
              <p className="text-gray-500 text-sm mt-2">Manage your active products and game accounts currently on the market.</p>
            </div>
            
            <Link href="/sell" className="group bg-white text-black pl-5 pr-6 py-3 rounded-full font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]">
              <div className="bg-black text-white p-1 rounded-full group-hover:rotate-90 transition-transform">
                <Plus size={14}/>
              </div>
              Create New Listing
            </Link>
          </div>

          {userData.products.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {userData.products.map((product) => (
                <ProfileProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="border-2 border-dashed border-white/5 bg-white/[0.02] rounded-[32px] py-24 flex flex-col items-center justify-center text-center group hover:border-white/10 transition-colors">
              <div className="bg-[#1a1a1a] p-6 rounded-full mb-6 group-hover:scale-110 transition-transform duration-500 shadow-xl border border-white/5">
                <PackageOpen size={40} className="text-gray-600 group-hover:text-violet-500 transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Your inventory is empty</h3>
              <p className="text-gray-500 max-w-sm mx-auto mb-8 text-sm leading-relaxed">
                You don't have any active listings yet. Start selling your accounts or rare items right now.
              </p>
              <Link href="/sell" className="text-violet-400 font-bold hover:text-white transition-colors text-xs uppercase tracking-widest border-b border-violet-500/30 hover:border-white pb-1">
                Start Selling Now
              </Link>
            </div>
          )}
        </div>

      </main>
    </div>
  )
}