"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Save } from "lucide-react"

export default function EditItemForm({ product }: { product: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    
    const formData = new FormData(e.currentTarget)

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        body: formData
      })

      if (res.ok) {
        router.push("/profile")
        router.refresh()
      } else {
        alert("Error updating item")
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-[#0f0f0f] border border-white/10 p-8 rounded-[32px] space-y-6">
      <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Title</label>
        <input name="title" defaultValue={product.title} className="w-full bg-[#141414] border border-white/5 rounded-xl px-5 py-4 font-bold text-white outline-none focus:border-violet-500" required />
      </div>

      <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Price (USD)</label>
        <input name="price" type="number" step="0.01" defaultValue={product.price} className="w-full bg-[#141414] border border-white/5 rounded-xl px-5 py-4 font-bold text-white outline-none focus:border-violet-500" required />
      </div>

      <div>
        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Description</label>
        <textarea name="description" rows={5} defaultValue={product.description} className="w-full bg-[#141414] border border-white/5 rounded-xl px-5 py-4 font-medium text-gray-300 outline-none focus:border-violet-500 resize-none"></textarea>
      </div>

      <button disabled={loading} className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all">
        {loading ? <Loader2 className="animate-spin" /> : <><Save size={18}/> SAVE CHANGES</>}
      </button>
    </form>
  )
}