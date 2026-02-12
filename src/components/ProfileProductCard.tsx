"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2, Edit, Loader2, Tag } from "lucide-react"
import Link from "next/link" // <--- Importante!

interface ProductProps {
  id: string
  title: string
  price: number
  image: string
  category: string
  gameType?: string | null // Ajuste de tipagem
}

export default function ProfileProductCard({ product }: { product: ProductProps }) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this listing permanently?")) return
    setIsDeleting(true)

    try {
      const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" })
      if (res.ok) {
        router.refresh()
      } else {
        alert("Failed to delete. Check console.")
        setIsDeleting(false)
      }
    } catch (error) {
      alert("Error deleting item")
      setIsDeleting(false)
    }
  }

  return (
    <div className="group relative bg-[#0f0f0f] border border-white/5 rounded-3xl overflow-hidden hover:border-violet-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-violet-900/20">
      <div className="relative h-48 w-full bg-[#141414] overflow-hidden">
        <img src={product.image} alt={product.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"/>
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white border border-white/10">
          {product.category}
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-bold text-lg text-white truncate mb-2">{product.title}</h3>
        <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400 mb-6">
          $ {product.price.toFixed(2)}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* BOTÃO EDITAR AGORA É UM LINK */}
          <Link 
            href={`/edit/${product.id}`}
            className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-gray-300 py-2.5 rounded-xl text-xs font-bold transition-colors"
          >
            <Edit size={14} /> Edit
          </Link>
          
          <button 
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 py-2.5 rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
          >
            {isDeleting ? <Loader2 size={14} className="animate-spin"/> : <><Trash2 size={14} /> Remove</>}
          </button>
        </div>
      </div>
    </div>
  )
}