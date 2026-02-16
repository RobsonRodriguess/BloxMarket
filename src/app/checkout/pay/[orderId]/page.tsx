"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { Copy, ShieldCheck, ArrowLeft, CreditCard, Wallet, CheckCircle2, Loader2, Lock, QrCode, ChevronRight } from "lucide-react";
import Link from "next/link";

export default function PayPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isConfirming, setIsConfirming] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CREDIT_CARD" | "PAYPAL">("PIX");
  
  // Estado para guardar o PIX Matemático
  const [pixPayload, setPixPayload] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadPaymentData() {
      try {
        // 1. Busca os dados do pedido
        const resOrder = await fetch(`/api/orders/${params.orderId}`);
        if (!resOrder.ok) return;
        const data = await resOrder.json();
        setOrder(data);

        // 2. Pede o PIX para a nossa API c/ Fallback
        const resAPI = await fetch("/api/checkout/mercadopago", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: params.orderId }),
        });

        if (resAPI.ok) {
          const apiData = await resAPI.json();
          setPixPayload(apiData.qrCode); // Aqui recebemos a chave copia e cola pronta!
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadPaymentData();
  }, [params.orderId]);

  // Função Escrow (Aprovação simulada para o TCC)
  const handleSimulatePayment = async () => {
    setIsConfirming(true);
    try {
      const res = await fetch("/api/checkout/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: params.orderId }),
      });
      if (res.ok) router.push(`/checkout/success/${params.orderId}`);
    } catch (error) {
      alert("Erro ao processar pagamento.");
    } finally {
      setIsConfirming(false);
    }
  };

  const copyToClipboard = () => {
    if(!pixPayload) return;
    navigator.clipboard.writeText(pixPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="min-h-screen bg-[#050505] flex items-center justify-center"><Loader2 className="animate-spin text-violet-500" size={40} /></div>;
  if (!order) return <div className="text-white text-center mt-20">Pedido não encontrado.</div>;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans py-12 px-4 selection:bg-violet-500/30">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-12">
            <Link href={`/product/${order.productId}`} className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest group">
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Cancelar
            </Link>
            <div className="flex items-center gap-2 text-gray-600">
                <Lock size={14}/>
                <span className="text-xs font-mono uppercase">Ambiente Seguro 256-bit SSL</span>
            </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* MÉTODOS DE PAGAMENTO */}
          <div className="lg:col-span-8 space-y-8">
            <h1 className="text-4xl font-black tracking-tighter">Como você quer pagar?</h1>
            
            <div className="flex gap-4 overflow-x-auto pb-2">
                {[
                    { id: "PIX", icon: QrCode, label: "Pix (Instantâneo)" },
                    { id: "CREDIT_CARD", icon: CreditCard, label: "Cartão de Crédito" },
                    { id: "PAYPAL", icon: Wallet, label: "PayPal" },
                ].map((method) => (
                    <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id as any)}
                        className={`flex items-center gap-3 px-6 py-4 rounded-2xl border transition-all whitespace-nowrap ${
                            paymentMethod === method.id 
                            ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]' 
                            : 'bg-white/5 text-gray-400 border-white/5 hover:bg-white/10'
                        }`}
                    >
                        <method.icon size={20} />
                        <span className="font-bold text-sm">{method.label}</span>
                    </button>
                ))}
            </div>

            <div className="bg-[#0a0a0a] border border-white/10 rounded-[32px] p-8 min-h-[400px] relative overflow-hidden">
                
                {/* --- ABA PIX --- */}
                {paymentMethod === "PIX" && (
                    <div className="flex flex-col md:flex-row items-center gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* AQUI ESTÁ A MÁGICA: Renderiza o SVG nativo com base no Payload */}
                        <div className="bg-white p-4 rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.1)] shrink-0 w-[232px] h-[232px] flex items-center justify-center">
                            {pixPayload ? (
                                <QRCodeSVG value={pixPayload} size={200} level="M" />
                            ) : (
                                <Loader2 className="animate-spin text-gray-400" size={40} />
                            )}
                        </div>
                        <div className="flex-1 w-full space-y-6">
                            <div>
                                <h3 className="text-xl font-bold mb-2">Escaneie o QR Code</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">
                                    Abra o app do seu banco, escolha a opção <strong>Pix &gt; Ler QR Code</strong>. Sistema anti-fraude ativado.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Ou copie o código</label>
                                <div className="flex gap-2">
                                    <input 
                                        readOnly 
                                        value={pixPayload || "Gerando código..."} 
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 text-xs font-mono text-gray-300 outline-none truncate"
                                    />
                                    <button 
                                        onClick={copyToClipboard}
                                        disabled={!pixPayload}
                                        className={`px-4 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                                            copied ? 'bg-green-500 text-black' : 'bg-white text-black hover:bg-gray-200 disabled:opacity-50'
                                        }`}
                                    >
                                        {copied ? <CheckCircle2 size={16}/> : <Copy size={16}/>}
                                        {copied ? "Copiado!" : "Copiar"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- ABA CARTÃO DE CRÉDITO --- */}
                {paymentMethod === "CREDIT_CARD" && (
                    <div className="max-w-md space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex gap-4">
                            <div className="w-full space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Número do Cartão</label>
                                <div className="relative">
                                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                                    <input type="text" placeholder="0000 0000 0000 0000" className="w-full bg-black border border-white/10 rounded-xl pl-12 pr-4 py-4 text-sm focus:border-violet-500 outline-none transition-colors font-mono" />
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Validade</label>
                                <input type="text" placeholder="MM/AA" className="w-full bg-black border border-white/10 rounded-xl px-4 py-4 text-sm focus:border-violet-500 outline-none transition-colors font-mono text-center" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">CVV</label>
                                <input type="password" placeholder="***" maxLength={3} className="w-full bg-black border border-white/10 rounded-xl px-4 py-4 text-sm focus:border-violet-500 outline-none transition-colors font-mono text-center" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Nome do Titular</label>
                            <input type="text" placeholder="COMO IMPRESSO NO CARTÃO" className="w-full bg-black border border-white/10 rounded-xl px-4 py-4 text-sm focus:border-violet-500 outline-none transition-colors uppercase" />
                        </div>
                    </div>
                )}

                {/* --- ABA PAYPAL --- */}
                {paymentMethod === "PAYPAL" && (
                    <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in slide-in-from-bottom-4 duration-500 py-12">
                        <div className="w-20 h-20 bg-[#00457C] rounded-full flex items-center justify-center mb-6 shadow-xl shadow-blue-900/20">
                            <Wallet size={32} className="text-white" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Conectar ao PayPal</h3>
                        <p className="text-gray-400 text-sm max-w-sm mx-auto mb-8">
                            Você será redirecionado para o ambiente seguro do PayPal para finalizar sua compra com proteção ao comprador.
                        </p>
                        <button className="bg-[#0070BA] hover:bg-[#005ea6] text-white px-8 py-3 rounded-full font-bold text-sm transition-colors flex items-center gap-2">
                            Continuar para PayPal <ChevronRight size={16}/>
                        </button>
                    </div>
                )}
            </div>
          </div>

          {/* COLUNA DE RESUMO DA COMPRA */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#0f0f0f] border border-white/10 rounded-[32px] p-8 shadow-2xl sticky top-8">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/5">
                    <img src={order.product?.image} className="w-16 h-16 rounded-xl object-cover border border-white/5 shrink-0" />
                    <div>
                        <h4 className="font-bold text-sm line-clamp-1">{order.product?.title}</h4>
                        <span className="bg-violet-500/10 text-violet-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase mt-1 inline-block">
                            {order.variantTitle || "Padrão"}
                        </span>
                    </div>
                </div>

                <div className="space-y-3 mb-8">
                    <div className="flex justify-between items-center pt-4 border-t border-white/5">
                        <span className="font-black text-sm uppercase tracking-widest">Total</span>
                        <span className="font-black text-2xl tracking-tighter text-white">R$ {order.amount.toFixed(2)}</span>
                    </div>
                </div>

                {/* Botão de Finalizar/Simular */}
                <button 
                    onClick={handleSimulatePayment} 
                    disabled={isConfirming || (paymentMethod === "PIX" && !pixPayload)}
                    className="w-full py-4 rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg bg-green-500 hover:bg-green-400 text-black disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isConfirming ? <Loader2 className="animate-spin" size={18}/> : <CheckCircle2 size={18}/>}
                    {paymentMethod === "PIX" ? "Simular Aprovação Pix" : "Finalizar Pagamento"}
                </button>
                
                <div className="mt-6 flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/5">
                    <ShieldCheck size={18} className="text-green-500 shrink-0 mt-0.5"/>
                    <div>
                        <h5 className="text-[10px] font-black uppercase text-green-500 mb-1">Retenção Ativada (Escrow)</h5>
                        <p className="text-[10px] text-gray-500 leading-relaxed">
                            O saldo do pagamento fica bloqueado no BloxMarket até que você confirme o recebimento do produto no seu painel.
                        </p>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}