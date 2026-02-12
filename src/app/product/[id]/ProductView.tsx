"use client"

import { useState } from "react";
import { 
  ShoppingCart, ShieldCheck, Star, MessageCircle, 
  User, Calendar, Clock, Award, CheckCircle, ChevronRight, Zap 
} from "lucide-react";

export default function ProductView({ product }: { product: any }) {
  const [currentImg, setCurrentImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0] || null);

  // Garante que sempre tenha array de imagens
  const images = product.images.length > 0 ? product.images : [{ url: product.image }];

  // Formata data de criação do vendedor
  const memberSince = new Date(product.seller?.createdAt || Date.now()).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="container mx-auto px-4 py-10 font-sans">
      
      {/* BREADCRUMB (Navegação no topo) */}
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-6 uppercase tracking-wider font-bold">
        <span>Home</span> <ChevronRight size={12}/>
        <span>{product.gameType}</span> <ChevronRight size={12}/>
        <span className="text-violet-400">{product.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* === COLUNA DA ESQUERDA (FOTOS + DESCRIÇÃO) === */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* GALERIA DE IMAGENS */}
          <div className="bg-[#0f0f0f] border border-white/5 rounded-3xl overflow-hidden p-2">
            <div className="relative h-[400px] rounded-2xl overflow-hidden bg-black/50">
              <img 
                src={images[currentImg]?.url || "/placeholder.png"} 
                className="w-full h-full object-contain"
                alt="Product Main"
              />
            </div>
            
            {/* Miniaturas */}
            {images.length > 1 && (
              <div className="flex gap-2 mt-2 overflow-x-auto pb-2 px-2">
                {images.map((img: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImg(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      currentImg === idx ? 'border-violet-500 opacity-100' : 'border-transparent opacity-50 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* DESCRIÇÃO DO ANÚNCIO (ESTILO GGMAX) */}
          <div className="bg-[#0f0f0f] border border-white/5 rounded-3xl p-8">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2 uppercase">
              <span className="w-1 h-6 bg-violet-500 rounded-full"></span>
              Descrição do Anúncio
            </h3>
            <div className="prose prose-invert max-w-none text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
              {product.description || "O vendedor não inseriu uma descrição detalhada para este produto."}
            </div>
          </div>
        </div>


        {/* === COLUNA DA DIREITA (SIDEBAR DE COMPRA + VENDEDOR) === */}
        <div className="space-y-6">
          
          {/* 1. CARTÃO DE COMPRA (PREÇO E BOTÃO) */}
          <div className="bg-[#0f0f0f] border border-white/10 rounded-3xl p-6 shadow-2xl">
            <h1 className="text-2xl font-black text-white mb-4 leading-tight">{product.title}</h1>
            
            <div className="flex items-center gap-2 mb-6">
              <span className="bg-violet-500/10 text-violet-400 text-[10px] font-black px-2 py-1 rounded border border-violet-500/20 uppercase">
                {product.category}
              </span>
              <span className="bg-green-500/10 text-green-400 text-[10px] font-black px-2 py-1 rounded border border-green-500/20 uppercase flex items-center gap-1">
                <Zap size={10} className="fill-green-400"/> Entrega Automática
              </span>
            </div>

            {/* Seletor de Variantes (Se houver) */}
            {product.variants.length > 0 && (
              <div className="mb-6 space-y-3">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Escolha uma opção:</label>
                <div className="grid gap-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                  {product.variants.map((variant: any) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`flex justify-between items-center p-3 rounded-xl border text-sm transition-all ${
                        selectedVariant?.id === variant.id
                          ? 'bg-violet-600/20 border-violet-500 text-white shadow-[0_0_15px_rgba(124,58,237,0.3)]'
                          : 'bg-black/20 border-white/5 text-gray-400 hover:bg-white/5'
                      }`}
                    >
                      <span className="font-bold truncate max-w-[150px]">{variant.title}</span>
                      <span className="font-mono text-green-400">R$ {variant.price.toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-white/5 pt-6 mt-2">
              <div className="flex justify-between items-end mb-4">
                <span className="text-gray-400 text-xs font-bold uppercase">Preço Final</span>
                <span className="text-4xl font-black text-white tracking-tighter">
                  R$ {(selectedVariant?.price || product.price).toFixed(2)}
                </span>
              </div>
              
              <button className="w-full bg-green-500 hover:bg-green-400 text-black font-black py-4 rounded-xl text-lg transition-all shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] active:scale-95 flex items-center justify-center gap-2">
                <ShoppingCart size={20} /> COMPRAR AGORA
              </button>
            </div>
          </div>

          {/* 2. CARTÃO DO VENDEDOR (O QUE VOCÊ PEDIU!) */}
          <div className="bg-[#0f0f0f] border border-white/10 rounded-3xl p-6">
            <h4 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Informações do Vendedor</h4>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 p-[2px]">
                   <img 
                    src={product.seller?.image || "https://github.com/shadcn.png"} 
                    className="w-full h-full rounded-full object-cover border-2 border-[#0f0f0f]"
                   />
                </div>
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-[#0f0f0f] rounded-full" title="Online"></div>
              </div>
              <div>
                <h3 className="text-white font-bold text-lg flex items-center gap-1">
                  {product.seller?.name || "Vendedor Anônimo"}
                  <ShieldCheck size={14} className="text-green-500"/>
                </h3>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Star size={10} className="text-yellow-500 fill-yellow-500"/>
                  <span className="text-white font-bold">5.0</span>
                  <span>(142 Vendas)</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-gray-500 flex items-center gap-2"><Calendar size={14}/> Membro desde</span>
                <span className="text-white font-bold">{memberSince}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-gray-500 flex items-center gap-2"><Award size={14}/> Verificação</span>
                <span className="text-green-400 font-bold flex items-center gap-1"><CheckCircle size={12}/> Documentos OK</span>
              </div>
              <div className="flex justify-between items-center py-2">
                 <span className="text-gray-500 flex items-center gap-2"><Clock size={14}/> Tempo de Resposta</span>
                 <span className="text-white font-bold">~15 minutos</span>
              </div>
            </div>

            <button className="w-full mt-4 bg-white/5 hover:bg-white/10 text-violet-400 font-bold py-3 rounded-xl text-xs transition-colors border border-violet-500/20 flex items-center justify-center gap-2">
               <MessageCircle size={16}/> ENVIAR MENSAGEM
            </button>
          </div>

          {/* 3. GARANTIAS */}
          <div className="bg-gradient-to-br from-violet-900/10 to-transparent border border-violet-500/20 rounded-3xl p-6">
             <div className="flex items-start gap-3">
                <ShieldCheck className="text-violet-400 shrink-0" size={24} />
                <div>
                   <h4 className="text-white font-bold text-sm mb-1">Garantia BloxMarket</h4>
                   <p className="text-gray-400 text-xs leading-relaxed">
                      Seu dinheiro fica retido até você confirmar que recebeu o produto. Transação 100% segura ou seu reembolso garantido.
                   </p>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}