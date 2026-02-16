"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  Gamepad2, 
  ArrowLeft, 
  Loader2, 
  ShieldCheck, 
  Lock 
} from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const { status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);

  // Pega a URL de onde o usuário veio ou manda pro perfil por padrão
  const callbackUrl = searchParams.get("callbackUrl") || "/profile";

  // Se o usuário já estiver logado, redireciona automaticamente
  useEffect(() => {
    if (status === "authenticated") {
      router.push(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const handleLogin = async (provider: string) => {
    setLoadingProvider(provider);
    try {
      await signIn(provider, { callbackUrl });
    } catch (error) {
      console.error("Login error:", error);
      setLoadingProvider(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-violet-500/30 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Glow FX */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Navigation Link */}
      <Link 
        href="/" 
        className="absolute top-10 left-10 flex items-center gap-2 text-gray-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
        Back to Home
      </Link>

      {/* LOGIN CARD */}
      <div className="max-w-md w-full bg-[#0f0f0f] border border-white/10 rounded-[40px] p-8 md:p-12 shadow-2xl relative z-10">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-t-[40px]"></div>

        {/* Logo & Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-violet-500/20 mx-auto mb-6">
            <Gamepad2 className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-black tracking-tighter mb-2 uppercase">Welcome Back</h1>
          <p className="text-gray-500 text-sm font-medium">Choose a provider to access your account</p>
        </div>

        {/* AUTH BUTTONS */}
        <div className="space-y-4">
          
          {/* Google Button */}
          <button 
            onClick={() => handleLogin("google")}
            disabled={loadingProvider !== null}
            className="w-full bg-white hover:bg-gray-100 text-black py-4 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            {loadingProvider === "google" ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                <img 
                  src="https://www.svgrepo.com/show/475656/google-color.svg" 
                  className="w-5 h-5" 
                  alt="Google"
                />
                Continue with Google
              </>
            )}
          </button>

          {/* Discord Button */}
          <button 
            onClick={() => handleLogin("discord")}
            disabled={loadingProvider !== null}
            className="w-full bg-[#5865F2] hover:bg-[#4752C4] text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 shadow-[0_0_20px_rgba(88,101,242,0.2)]"
          >
            {loadingProvider === "discord" ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                <img 
                  src="https://www.svgrepo.com/show/353655/discord-icon.svg" 
                  className="w-5 h-5 brightness-0 invert" 
                  alt="Discord"
                />
                Continue with Discord
              </>
            )}
          </button>

        </div>

        {/* Security Footer */}
        <div className="mt-10 pt-8 border-t border-white/5 flex flex-col items-center gap-4">
          <div className="flex items-center gap-6 text-gray-600">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
              <ShieldCheck size={14} className="text-green-500" /> Secure
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
              <Lock size={14} className="text-violet-500" /> SSL
            </div>
          </div>
          <p className="text-[9px] text-gray-700 text-center leading-relaxed font-medium uppercase tracking-[0.1em]">
            By signing in, you agree to our Terms of Service <br/> and Privacy Policy.
          </p>
        </div>
      </div>

      {/* Footer Quote */}
      <p className="mt-12 text-gray-600 text-[10px] font-black uppercase tracking-[0.4em]">
        BloxMarket &bull; International Trade Standard
      </p>
    </div>
  );
}