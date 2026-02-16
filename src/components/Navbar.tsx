"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { 
  Search, ShoppingCart, Zap, Gamepad2, ChevronDown, 
  LayoutDashboard, Store, LogOut, ShoppingBag, X 
} from "lucide-react";

export default function Navbar({ session }: { session: any }) {
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Função que desloga o usuário e recarrega a página atual sem ir pra tela preta
  const handleSignOut = async () => {
    await signOut({ redirect: true, callbackUrl: "/" });
  };

  return (
    <>
      <nav className="fixed top-0 w-full z-40 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 cursor-pointer group">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform">
              <Gamepad2 className="text-white" size={24} />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              Blox<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">Market</span>
            </span>
          </Link>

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
            <Link href="/sell" className="hidden sm:flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-white transition-colors">
              <Zap size={16} className="text-yellow-500" /> Sell Item
            </Link>
            
            <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
              <ShoppingCart size={22} />
              <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
            </button>
            
            {session?.user ? (
              <div className="relative group">
                <Link href="/profile" className="flex items-center gap-3 bg-white/5 border border-white/10 hover:bg-white/10 px-2 sm:px-4 py-2 rounded-full transition-all">
                  {/* A MÁGICA DA IMAGEM AQUI: referrerPolicy="no-referrer" */}
                  <img 
                    src={session.user.image || "https://github.com/shadcn.png"} 
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full border border-white/20 object-cover" 
                    alt="Avatar"
                  />
                  <span className="hidden sm:block text-sm font-bold text-white truncate max-w-[100px]">
                    {session.user.name?.split(' ')[0] || "Perfil"}
                  </span>
                  <ChevronDown size={16} className="text-gray-400 group-hover:rotate-180 transition-transform hidden sm:block"/>
                </Link>

                {/* Dropdown Menu */}
                <div className="absolute right-0 mt-3 w-56 bg-[#0f0f0f]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all translate-y-2 group-hover:translate-y-0 z-50 overflow-hidden flex flex-col">
                  <div className="px-4 py-3 border-b border-white/5 bg-white/5">
                    <p className="text-xs text-gray-400">Logado como</p>
                    <p className="text-sm font-bold text-white truncate">{session.user.email}</p>
                  </div>

                  <Link href="/profile" className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
                    <LayoutDashboard size={16} className="text-violet-400"/> Dashboard
                  </Link>
                  <Link href="/profile/purchases" className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
                    <ShoppingBag size={16} className="text-violet-400"/> Minhas Compras
                  </Link>
                  <Link href="/profile/sales" className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-300 hover:bg-white/5 hover:text-white transition-colors">
                    <Store size={16} className="text-violet-400"/> Painel de Vendas
                  </Link>
                  
                  <div className="border-t border-white/5 my-1"></div>
                  
                  {/* BOTÃO QUE ABRE O MODAL */}
                  <button 
                    onClick={() => setShowLogoutModal(true)} 
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={16}/> Sair da conta
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/login" className="bg-white text-black hover:bg-gray-200 px-6 py-2 rounded-full font-bold text-sm transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* --- MODAL DE CONFIRMAÇÃO (Desenhado por cima de tudo) --- */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm px-4 animate-in fade-in duration-200">
          <div className="bg-[#0f0f0f] border border-white/10 p-8 rounded-[32px] shadow-2xl max-w-sm w-full relative scale-in-95 animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowLogoutModal(false)} 
              className="absolute top-6 right-6 text-gray-500 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-colors"
            >
              <X size={16}/>
            </button>
            
            <div className="w-16 h-16 bg-red-500/10 flex items-center justify-center rounded-2xl mb-6 mx-auto border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.15)]">
              <LogOut className="text-red-500" size={32} />
            </div>
            
            <h3 className="text-2xl font-black text-center text-white mb-2">Sign Out</h3>
            <p className="text-gray-400 text-center text-sm mb-8 leading-relaxed">
              Are you sure you want to sign out? You will need to log in again to manage your items.
            </p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => setShowLogoutModal(false)} 
                className="flex-1 py-3.5 rounded-xl font-bold text-sm text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSignOut} 
                className="flex-1 py-3.5 rounded-xl font-bold text-sm text-white bg-red-600 hover:bg-red-500 transition-colors shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] active:scale-95"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}