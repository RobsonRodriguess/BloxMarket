"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  ShoppingCart, ShieldCheck, Star, MessageCircle, 
  Calendar, Award, CheckCircle, ChevronRight, Zap, Loader2, XCircle, UserRoundX, LogIn 
} from "lucide-react";
import Link from "next/link";

export default function ProductView({ product }: { product: any }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [currentImg, setCurrentImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0] || null);
  const [isProcessing, setIsProcessing] = useState(false);

  const images = product.images.length > 0 ? product.images : [{ url: product.image }];

  const memberSince = new Date(product.seller?.createdAt || Date.now()).toLocaleDateString('en-US', {
    month: 'long', year: 'numeric'
  });

  // --- LOGIC CHECKS ---
  const isOutOfStock = selectedVariant ? selectedVariant.stock < 1 : product.sold;
  const isLoggedIn = status === "authenticated";
  const isOwner = isLoggedIn && session?.user?.email === product.seller?.email;

  const handleCheckout = async () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    if (isOutOfStock || isOwner) return; 

    setIsProcessing(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          variantId: selectedVariant?.id || null,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/checkout/pay/${data.orderId}`);
      } else {
        const errorText = await response.text();
        alert(errorText || "Error initiating purchase.");
      }
    } catch (error) {
      alert("Connection error while processing your order.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 font-sans selection:bg-violet-500/30">
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-6 uppercase tracking-wider font-bold">
        <Link href="/" className="hover:text-white transition-colors">Home</Link> <ChevronRight size={12}/>
        <span>{product.gameType}</span> <ChevronRight size={12}/>
        <span className="text-violet-400">{product.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: MEDIA & DESCRIPTION */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-[#0f0f0f] border border-white/5 rounded-3xl overflow-hidden p-2">
            <div className="relative h-[450px] rounded-2xl overflow-hidden bg-black/50">
              <img 
                src={images[currentImg]?.url || "/placeholder.png"} 
                className="w-full h-full object-contain" 
                alt="Product Preview" 
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 mt-2 overflow-x-auto pb-2 px-2 custom-scrollbar">
                {images.map((img: any, idx: number) => (
                  <button 
                    key={idx} 
                    onClick={() => setCurrentImg(idx)} 
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      currentImg === idx ? 'border-violet-500 opacity-100' : 'border-transparent opacity-50 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} className="w-full h-full object-cover" alt="Thumbnail" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#0f0f0f] border border-white/5 rounded-3xl p-8 shadow-xl">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2 uppercase tracking-tight">
              <span className="w-1.5 h-6 bg-violet-500 rounded-full"></span> Listing Description
            </h3>
            <div className="prose prose-invert max-w-none text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
              {product.description || "The seller has not provided a description."}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: BUY CARD & SELLER INFO */}
        <div className="space-y-6">
          <div className="bg-[#0f0f0f] border border-white/10 rounded-[32px] p-8 shadow-2xl sticky top-24">
            <h1 className="text-2xl font-black text-white mb-4 leading-tight tracking-tight">{product.title}</h1>
            
            <div className="flex items-center gap-2 mb-8">
              <span className="bg-violet-500/10 text-violet-400 text-[10px] font-black px-2.5 py-1 rounded border border-violet-500/20 uppercase">
                {product.category}
              </span>
              <span className="bg-green-500/10 text-green-400 text-[10px] font-black px-2.5 py-1 rounded border border-green-500/20 uppercase flex items-center gap-1.5">
                <Zap size={10} className="fill-green-400"/> Instant Delivery
              </span>
            </div>

            {product.variants.length > 0 && (
              <div className="mb-8 space-y-3">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Select an option:</label>
                <div className="grid gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                  {product.variants.map((variant: any) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`flex justify-between items-center p-4 rounded-2xl border text-sm transition-all ${
                        selectedVariant?.id === variant.id 
                          ? 'bg-violet-600/20 border-violet-500 text-white shadow-[0_0_20px_rgba(124,58,237,0.2)]' 
                          : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/5'
                      }`}
                    >
                      <span className="font-bold truncate max-w-[150px]">{variant.title}</span>
                      <div className="flex items-center gap-2">
                        {variant.stock < 1 && <span className="text-[9px] bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded uppercase font-black">Sold Out</span>}
                        <span className="font-mono text-green-400 font-bold">$ {variant.price.toFixed(2)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-white/5 pt-8">
              <div className="flex justify-between items-end mb-6">
                <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Final Price</span>
                <span className="text-4xl font-black text-white tracking-tighter">
                  $ {(selectedVariant?.price || product.price).toFixed(2)}
                </span>
              </div>
              
              {/* DYNAMIC ACTION BUTTON */}
              <button 
                onClick={handleCheckout}
                disabled={isProcessing || isOutOfStock || isOwner}
                className={`w-full font-black py-4 rounded-2xl text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-[0.98] ${
                  !isLoggedIn 
                    ? "bg-violet-600 hover:bg-violet-500 text-white shadow-[0_0_25px_rgba(124,58,237,0.3)]" 
                  : isOwner
                    ? "bg-white/5 text-gray-500 border border-white/10 cursor-not-allowed" 
                  : isOutOfStock 
                    ? "bg-red-500/10 text-red-500 border border-red-500/20 cursor-not-allowed" 
                    : "bg-green-500 hover:bg-green-400 text-black shadow-[0_0_25px_rgba(34,197,94,0.3)]"
                }`}
              >
                {isProcessing ? <Loader2 className="animate-spin" size={20} /> : (
                  !isLoggedIn ? <><LogIn size={18}/> Log in to Buy</> :
                  isOwner ? <><UserRoundX size={18}/> Your Listing</> :
                  isOutOfStock ? <><XCircle size={18}/> Sold Out</> : 
                  <><ShoppingCart size={18} /> Buy Now</>
                )}
              </button>
            </div>
          </div>

          {/* SELLER INFORMATION CARD - NOW CLICKABLE */}
          <Link 
            href={`/user/${product.seller?.id || 'unknown'}`}
            className="block bg-[#0f0f0f] border border-white/10 rounded-[32px] p-6 hover:border-violet-500/40 transition-all group shadow-xl"
          >
            <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-6">Seller Information</h4>
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 p-[2px] group-hover:rotate-12 transition-transform duration-500">
                   <img 
                    src={product.seller?.image || "https://github.com/shadcn.png"} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover border-4 border-[#0f0f0f]" 
                    alt="Seller Avatar" 
                   />
                </div>
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-[#0f0f0f] rounded-full"></div>
              </div>
              <div className="min-w-0">
                <h3 className="text-white font-bold text-lg flex items-center gap-1.5 truncate">
                  {product.seller?.name || "Anonymous Seller"} <ShieldCheck size={16} className="text-green-500 shrink-0"/>
                </h3>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Star size={12} className="text-yellow-500 fill-yellow-500"/> <span className="text-white font-bold">5.0</span> <span>(142 Reviews)</span>
                </div>
              </div>
            </div>
            <div className="space-y-3 text-xs border-t border-white/5 pt-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2"><Calendar size={14}/> Member since</span>
                <span className="text-gray-300 font-bold">{memberSince}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-2"><Award size={14}/> Status</span>
                <span className="text-green-400 font-bold flex items-center gap-1"><CheckCircle size={12}/> Verified</span>
              </div>
            </div>
            <div className="w-full mt-6 bg-white/5 text-violet-400 font-bold py-3.5 rounded-2xl text-[10px] uppercase tracking-widest transition-colors border border-violet-500/20 flex items-center justify-center gap-2 group-hover:bg-violet-500/10">
               <MessageCircle size={14}/> View Seller Profile
            </div>
          </Link>

          {/* SECURE ESCROW PROTECTION */}
          <div className="bg-gradient-to-br from-violet-900/10 to-transparent border border-violet-500/20 rounded-[32px] p-6 shadow-xl">
             <div className="flex items-start gap-4">
                <div className="p-2 bg-violet-500/10 rounded-xl border border-violet-500/20">
                  <ShieldCheck className="text-violet-400" size={24} />
                </div>
                <div>
                   <h4 className="text-white font-bold text-sm mb-1 uppercase tracking-tight">BloxMarket Protection</h4>
                   <p className="text-gray-500 text-[10px] leading-relaxed font-medium">
                     Your payment is held in escrow until you confirm the delivery. 100% safe transaction or your money back guaranteed.
                   </p>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}