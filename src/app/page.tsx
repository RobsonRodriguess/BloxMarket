import { db } from "../lib/db"; // Importando o banco
import Link from 'next/link'
import { Search, ShoppingCart, Zap, Sword, Ghost, ShieldCheck, Gamepad2, ArrowRight, Star, Flame, Globe, ShoppingBag, Tag } from 'lucide-react'

// Garante que a home sempre mostre dados frescos
export const dynamic = 'force-dynamic';

export default async function Home() {
  // --- BUSCA OS DADOS REAIS DO BANCO ---
  const products = await db.product.findMany({
    orderBy: { createdAt: 'desc' }, // Mais recentes primeiro
    take: 8, // Limita a 8 produtos na home pra não ficar gigante
    include: { variants: true }
  });

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-violet-500/30">
      
      {/* --- AMBIENT BACKGROUND --- */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px] mix-blend-screen animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-blue-600/5 rounded-full blur-[150px] mix-blend-screen"></div>
      </div>

      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Gamepad2 className="text-white" size={24} />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              Blox<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">Market</span>
            </span>
          </div>

          <div className="hidden md:flex flex-1 max-w-lg mx-12">
            <div className="relative w-full group">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-blue-600 rounded-full blur opacity-10 group-focus-within:opacity-30 transition-opacity"></div>
              <div className="relative bg-[#121212] border border-white/10 rounded-full flex items-center px-4 py-2.5">
                <Search className="text-gray-500 w-5 h-5 mr-3" />
                <input
                  type="text"
                  placeholder="Search for fruits, accounts, pets..."
                  className="w-full bg-transparent text-sm text-gray-200 placeholder-gray-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/sell" className="hidden sm:flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors">
              <Zap size={16} className="text-yellow-500" /> Sell Item
            </Link>
            <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
              <ShoppingCart size={22} />
              <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
            </button>
            <Link href="/login" className="bg-white text-black hover:bg-gray-200 px-6 py-2 rounded-full font-bold text-sm transition-all shadow-lg shadow-white/5">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-20 px-4 z-10 overflow-hidden">
        <div className="container mx-auto flex flex-col md:flex-row items-center gap-12">
          
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-900/20 border border-violet-500/20 text-xs font-bold text-violet-300 mb-6 uppercase tracking-wider">
              <Globe size={12} /> The #1 Global Marketplace
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
              The Ultimate Shop for <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-white">Rare Items</span>
            </h1>
            
            <p className="text-lg text-gray-400 mb-8 max-w-xl mx-auto md:mx-0 leading-relaxed">
              Buy Mythical Fruits, Legendary Pets, and Full Access Accounts with instant delivery and guaranteed safety.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <button className="px-8 py-4 bg-white text-black rounded-2xl font-bold text-lg hover:scale-105 transition-transform flex items-center justify-center gap-2">
                Browse Offers <ArrowRight size={20}/>
              </button>
              <button className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold text-lg hover:bg-white/10 transition-colors flex items-center justify-center gap-2 backdrop-blur-sm">
                <ShieldCheck size={20} className="text-green-400"/> Is it Safe?
              </button>
            </div>

            <div className="mt-10 flex items-center justify-center md:justify-start gap-8 border-t border-white/5 pt-8">
               <div>
                  <div className="text-2xl font-bold text-white">24/7</div>
                  <div className="text-xs text-gray-500 uppercase">Support</div>
               </div>
               <div className="w-px h-8 bg-white/10"></div>
               <div>
                  <div className="text-2xl font-bold text-white">100%</div>
                  <div className="text-xs text-gray-500 uppercase">Warranty</div>
               </div>
               <div className="w-px h-8 bg-white/10"></div>
               <div>
                  <div className="text-2xl font-bold text-white">Instant</div>
                  <div className="text-xs text-gray-500 uppercase">Delivery</div>
               </div>
            </div>
          </div>

          <div className="flex-1 relative flex justify-center">
             <div className="absolute w-[400px] h-[400px] bg-gradient-to-tr from-violet-600/30 to-fuchsia-600/30 rounded-full blur-[80px] animate-pulse"></div>
             
             <img 
               src="https://images.unsplash.com/photo-1627856013091-fed0e495a516?q=80&w=1000&auto=format&fit=crop" 
               alt="Hero Character" 
               className="relative w-[400px] h-[500px] object-cover rounded-3xl shadow-2xl shadow-violet-900/50 border border-white/10 rotate-3 hover:rotate-0 transition-all duration-500 z-10"
             />
             
             <div className="absolute bottom-10 left-10 bg-[#151515]/90 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-xl z-20 animate-bounce delay-700">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                      <Flame className="text-white fill-white" size={20}/>
                   </div>
                   <div>
                      <div className="text-xs text-gray-400">Trending Now</div>
                      <div className="font-bold text-sm">Leopard Fruit</div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* --- CATEGORIES (BENTO GRID) --- */}
      <section className="py-20 bg-[#080808]">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-2">
            <Star className="text-yellow-400 fill-yellow-400" /> Choose Your Game
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 h-auto md:h-[600px]">
            {/* Card Blox Fruits (Large) */}
            <Link href="/blox-fruits" className="group relative md:row-span-2 rounded-3xl overflow-hidden border border-white/10 cursor-pointer">
              <img 
                src="https://wallpapers.com/images/hd/blox-fruits-roblox-cool-game-0op0750531580971.jpg" 
                alt="Blox Fruits"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90"></div>
              
              <div className="absolute bottom-0 left-0 p-8 w-full z-10">
                <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-md mb-3 inline-block">BEST SELLER</span>
                <h3 className="text-4xl font-extrabold text-white mb-2">Blox Fruits</h3>
                <p className="text-gray-300 text-sm mb-6 line-clamp-2">
                  Dominate the seas. Get Leopards, Dragons, and Kitsunes at the lowest market price.
                </p>
                <div className="flex items-center gap-2 text-sm font-bold text-violet-300 group-hover:text-white transition-colors">
                  View Offers <ArrowRight size={16}/>
                </div>
              </div>
            </Link>

            {/* Card Adopt Me */}
            <Link href="/adopt-me" className="group relative rounded-3xl overflow-hidden border border-white/10 cursor-pointer">
               <img 
                 src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1000" 
                 alt="Adopt Me"
                 className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80"></div>
               <div className="absolute bottom-0 left-0 p-6 z-10">
                  <div className="flex items-center gap-2 mb-1">
                     <Ghost size={18} className="text-pink-400"/>
                     <h3 className="text-xl font-bold">Adopt Me!</h3>
                  </div>
                  <p className="text-xs text-gray-300">Neon Pets, Mega Neons & Potions.</p>
               </div>
            </Link>

            {/* Card MM2 */}
            <Link href="/mm2" className="group relative rounded-3xl overflow-hidden border border-white/10 cursor-pointer">
               <img 
                 src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=1000" 
                 alt="MM2"
                 className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80"></div>
               <div className="absolute bottom-0 left-0 p-6 z-10">
                  <div className="flex items-center gap-2 mb-1">
                     <Sword size={18} className="text-red-500"/>
                     <h3 className="text-xl font-bold">Murder Mystery 2</h3>
                  </div>
                  <p className="text-xs text-gray-300">Godlies, Chromas & Rare Knives.</p>
               </div>
            </Link>

            {/* Card Other Games */}
            <Link href="/outros" className="md:col-span-2 group relative rounded-3xl overflow-hidden border border-white/10 bg-[#111] flex items-center justify-between p-8 hover:bg-[#151515] transition-colors">
                <div>
                   <h3 className="text-2xl font-bold text-white mb-2">Other Games</h3>
                   <p className="text-gray-400 text-sm max-w-xs">Pet Simulator 99, Anime Defenders, BedWars, TTD and much more.</p>
                </div>
                <div className="h-14 w-14 bg-white/5 rounded-full flex items-center justify-center border border-white/10 group-hover:bg-white group-hover:text-black transition-all">
                  <ArrowRight size={24} />
                </div>
            </Link>
          </div>
        </div>
      </section>

      {/* --- LIVE LISTINGS (DADOS REAIS DO BANCO) --- */}
      <section className="py-20 bg-[#050505] relative">
         {/* Background glow for this section */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-violet-600/5 blur-[100px] -z-10"></div>

         <div className="container mx-auto px-6">
            <div className="flex items-center justify-between mb-10">
               <div>
                  <h2 className="text-3xl font-bold flex items-center gap-2">
                     <ShoppingBag className="text-violet-500" /> Latest Drops
                  </h2>
                  <p className="text-gray-400 text-sm mt-1">Fresh items listed by the community.</p>
               </div>
               <Link href="/search" className="text-violet-400 font-bold hover:text-white transition-colors text-sm">
                  View All &rarr;
               </Link>
            </div>

            {/* GRID DE PRODUTOS REAIS */}
            {products.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {products.map((product) => (
                  <Link 
                     key={product.id} 
                     href={`/product/${product.id}`} 
                     className="group bg-[#0f0f0f] border border-white/5 rounded-3xl overflow-hidden hover:border-violet-500/50 hover:shadow-2xl hover:shadow-violet-900/10 hover:-translate-y-1 transition-all duration-300"
                  >
                     {/* Imagem */}
                     <div className="h-56 overflow-hidden relative bg-[#111]">
                        <img 
                        src={product.image || "/placeholder.png"} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        alt={product.title}
                        />
                        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-[10px] font-bold px-2 py-1 rounded-lg uppercase text-white border border-white/10 flex items-center gap-1">
                           <Tag size={10} className="text-violet-400"/> {product.gameType}
                        </div>
                     </div>

                     {/* Conteúdo */}
                     <div className="p-5">
                        <div className="flex items-center gap-2 mb-3">
                        <span className="text-[10px] font-black text-violet-300 uppercase bg-violet-500/10 px-2 py-1 rounded border border-violet-500/20">
                           {product.category}
                        </span>
                        </div>
                        
                        <h3 className="font-bold text-lg text-white mb-2 truncate group-hover:text-violet-400 transition-colors">{product.title}</h3>
                        
                        <div className="flex justify-between items-center border-t border-white/5 pt-4 mt-2">
                        <div>
                           <p className="text-[10px] text-gray-500 uppercase font-bold">Starting at</p>
                           <p className="text-xl font-black text-green-400">
                              ${product.price.toFixed(2)}
                           </p>
                        </div>
                        <div className="bg-white text-black p-2.5 rounded-full group-hover:bg-violet-600 group-hover:text-white transition-all shadow-lg">
                           <ArrowRight size={18} />
                        </div>
                        </div>
                     </div>
                  </Link>
                  ))}
               </div>
            ) : (
               /* EMPTY STATE */
               <div className="text-center py-20 border-2 border-dashed border-white/10 rounded-3xl bg-white/5">
                  <Gamepad2 size={48} className="text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white">No items found</h3>
                  <p className="text-gray-500 mb-6">Be the first to list an item on the market.</p>
                  <Link href="/sell" className="bg-violet-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-violet-500 transition-colors">
                  Create Listing
                  </Link>
               </div>
            )}
         </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="border-t border-white/5 bg-[#050505] py-12 text-center">
        <p className="text-gray-600 text-sm">© 2024 BloxMarket. Power to the players.</p>
      </footer>

    </div>
  )
}