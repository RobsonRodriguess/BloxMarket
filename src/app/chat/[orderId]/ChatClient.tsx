"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Send, ShieldCheck, AlertCircle, Lock, Package, Clock, ShieldAlert, ArrowLeft } from "lucide-react";

export default function ChatClient({ order, currentUserEmail }: { order: any, currentUserEmail: string }) {
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const seller = order.product.seller;
  const buyer = order.buyer;
  const isBuyer = currentUserEmail === buyer.email;

  const fetchMessages = async () => {
    const res = await fetch(`/api/chat?orderId=${order.id}`);
    if (res.ok) setMessages(await res.json());
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [order.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    const text = newMessage;
    setNewMessage("");

    await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, orderId: order.id })
    });
    fetchMessages();
  };

  // Função para tratar imagens quebradas no chat
  const handleImageError = (e: any) => {
    e.currentTarget.src = "https://github.com/shadcn.png";
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pt-24 pb-12 px-4 selection:bg-violet-500/30">
      <div className="max-w-7xl mx-auto h-[82vh] flex gap-8">
        
        {/* === SIDEBAR (RESUMO PREMIUM) === */}
        <div className="w-[350px] shrink-0 bg-[#0a0a0a] border border-white/5 rounded-[32px] p-6 flex-col hidden lg:flex shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-violet-600 to-indigo-600"></div>
          
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => router.back()} className="text-gray-500 hover:text-white transition-colors p-1 bg-white/5 rounded-lg border border-white/5">
              <ArrowLeft size={16} />
            </button>
            <h2 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-0.5">Informações do Pedido</h2>
          </div>
          
          <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex gap-4 mb-8">
            <img 
              src={order.product?.image} 
              onError={handleImageError}
              className="w-16 h-16 rounded-xl object-cover shrink-0" 
              alt="Produto" 
            />
            <div className="flex flex-col justify-center min-w-0">
              <h3 className="font-bold text-sm line-clamp-2 leading-tight">{order.product?.title}</h3>
              <p className="text-[10px] text-violet-400 font-black uppercase mt-2 bg-violet-500/10 px-2 py-0.5 rounded w-fit">
                {order.variantTitle || "Padrão"}
              </p>
            </div>
          </div>

          <div className="space-y-4 flex-1">
             <div className="flex justify-between items-center text-sm border-b border-white/5 pb-4">
                <span className="text-gray-500 flex items-center gap-2 shrink-0"><Package size={16}/> Comprador</span>
                {/* A MÁGICA DO TEXTO LONGO AQUI (truncate) */}
                <span className="font-bold text-gray-300 truncate ml-4 text-right" title={buyer.name || "Usuário"}>
                  {buyer.name || "Usuário"}
                </span>
             </div>
             <div className="flex justify-between items-center text-sm border-b border-white/5 pb-4">
                <span className="text-gray-500 flex items-center gap-2 shrink-0"><Lock size={16}/> Valor Protegido</span>
                <span className="font-black text-green-400 text-lg">R$ {order.amount.toFixed(2)}</span>
             </div>
             <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 flex items-center gap-2 shrink-0"><Clock size={16}/> Status</span>
                <span className="bg-green-500/10 text-green-500 text-[10px] font-black uppercase px-2 py-1 rounded border border-green-500/20">Pago</span>
             </div>
          </div>

          <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-2xl flex items-start gap-3 mt-auto">
            <ShieldAlert className="text-red-400 shrink-0 mt-0.5" size={16} />
            <p className="text-[10px] text-gray-400 leading-relaxed">
              <strong>Atenção:</strong> Jamais envie dinheiro, senhas ou realize acordos fora da plataforma. Não nos responsabilizamos por negócios externos.
            </p>
          </div>
        </div>

        {/* === CHAT AREA === */}
        <div className="flex-1 bg-[#0a0a0a] border border-white/5 rounded-[32px] flex flex-col overflow-hidden shadow-2xl relative">
          
          {/* Header do Chat */}
          <div className="absolute top-0 inset-x-0 z-10 backdrop-blur-xl bg-black/60 border-b border-white/5 p-4 md:p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Botão voltar Mobile */}
              <button onClick={() => router.back()} className="lg:hidden text-gray-400 hover:text-white mr-2">
                <ArrowLeft size={20} />
              </button>

              <div className="relative">
                <img 
                  src={isBuyer ? seller.image || "https://github.com/shadcn.png" : buyer.image || "https://github.com/shadcn.png"} 
                  onError={handleImageError}
                  className="w-12 h-12 rounded-full object-cover border-2 border-white/10" 
                  alt="Avatar" 
                />
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-black rounded-full"></div>
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-white text-base truncate">
                  {isBuyer ? seller.name || "Vendedor" : buyer.name || "Comprador"}
                </h3>
                <p className="text-[10px] text-green-400 font-black uppercase tracking-widest mt-0.5">Atendimento Online</p>
              </div>
            </div>
          </div>

          {/* Área de Mensagens */}
          <div className="flex-1 p-6 pt-32 overflow-y-auto space-y-6 bg-gradient-to-b from-[#050505] to-[#0a0a0a] custom-scrollbar">
            <div className="flex justify-center my-4">
               <span className="bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full flex items-center gap-2 shadow-[0_0_15px_rgba(34,197,94,0.1)]">
                 <ShieldCheck size={14} /> Sala de Chat Criptografada
               </span>
            </div>

            {messages.length === 0 && (
               <div className="text-center text-gray-600 text-xs mt-10 font-medium">Nenhuma mensagem ainda. Diga olá!</div>
            )}

            {messages.map((msg, i) => {
              const isMe = msg.sender.email === currentUserEmail;
              const timeString = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

              return (
                <div key={i} className={`flex items-end gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                  {!isMe && (
                    <img 
                      src={msg.sender.image || "https://github.com/shadcn.png"} 
                      onError={handleImageError}
                      className="w-8 h-8 rounded-full object-cover shrink-0 mb-1" 
                      alt="Avatar" 
                    />
                  )}
                  
                  <div className={`flex flex-col ${isMe ? "items-end" : "items-start"} max-w-[75%]`}>
                    <div className={`p-4 shadow-lg ${
                      isMe 
                      ? "bg-violet-600 text-white rounded-2xl rounded-tr-sm" 
                      : "bg-[#1a1a1a] border border-white/5 text-gray-200 rounded-2xl rounded-tl-sm"
                    }`}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>
                    <span className={`text-[9px] text-gray-600 font-mono mt-1 ${isMe ? "mr-1" : "ml-1"}`}>{timeString}</span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} className="h-1" />
          </div>

          {/* Input */}
          <div className="p-4 md:p-6 bg-[#0a0a0a] border-t border-white/5">
            <div className="flex items-center gap-2 bg-black border border-white/10 rounded-2xl p-2 pr-2 focus-within:border-violet-500 transition-colors focus-within:ring-2 focus-within:ring-violet-500/20 shadow-inner">
               <input 
                 type="text" 
                 value={newMessage}
                 onChange={(e) => setNewMessage(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                 placeholder="Digite sua mensagem e pressione Enter..." 
                 className="flex-1 bg-transparent border-none outline-none text-sm px-4 py-3 text-white placeholder:text-gray-600"
               />
               <button 
                 onClick={sendMessage} 
                 disabled={!newMessage.trim()}
                 className="w-12 h-12 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-gray-800 disabled:text-gray-500 flex items-center justify-center text-white transition-all active:scale-95 shrink-0"
               >
                 <Send size={18} className="ml-1" />
               </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}