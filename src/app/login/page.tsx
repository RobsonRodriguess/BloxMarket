// src/app/login/page.tsx
"use client"

import { signIn } from "next-auth/react"
import { Gamepad2 } from "lucide-react"

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#0f0f0f] border border-white/10 rounded-3xl p-10 shadow-2xl text-center">
        <div className="w-16 h-16 bg-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Gamepad2 size={32} />
        </div>
        <h1 className="text-3xl font-bold mb-8">Sign in</h1>
        
        <div className="space-y-4">
          <button 
            onClick={() => signIn("google", { callbackUrl: "/profile" })}
            className="w-full bg-white text-black py-4 rounded-xl font-bold flex items-center justify-center gap-3"
          >
            Continue with Google
          </button>
          <button 
            onClick={() => signIn("discord", { callbackUrl: "/profile" })}
            className="w-full bg-[#5865F2] text-white py-4 rounded-xl font-bold"
          >
            Continue with Discord
          </button>
        </div>
      </div>
    </div>
  )
}