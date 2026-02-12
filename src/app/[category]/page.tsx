"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { 
  Filter, Search, ShieldCheck, 
  ShoppingCart, Tag, Zap, Loader2, DollarSign
} from "lucide-react"

export default function CategoryPage({ params }: { params: any }) {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [categoryName, setCategoryName] = useState("")

  useEffect(() => {
    async function loadData() {
      try {
        const resolvedParams = await params
        const slug = resolvedParams.category
        setCategoryName(slug.replace(/-/g, ' '))

        // Chama a API que acabamos de restaurar
        const res = await fetch(`/api/products?category=${slug}`)
        
        if (!res.ok) throw new Error("API Falhou")
        
        const data = await res.json()
        setProducts(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error("Fetch error:", error)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [params])

  // Lógica de Filtro
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(search.toLowerCase())
      const matchesType = selectedTypes.length === 0 || selectedTypes.includes(product.gameType)
      
      const price = product.price || 0
      const matchesMinPrice = minPrice === "" || price >= parseFloat(minPrice)
      const matchesMaxPrice = maxPrice === "" || price <= parseFloat(maxPrice)

      return matchesSearch && matchesType && matchesMinPrice && matchesMaxPrice
    })
  }, [search, selectedTypes, minPrice, maxPrice, products])

  const toggleType = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    )
  }

  if (loading) return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <Loader2 className="animate-spin text-violet-500" size={40} />
    </div>
  )

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      
      {/* HEADER ESCURO (IGUAL SEU PRINT ANTIGO) */}
      <div className="pt-32 pb-12 px-8 bg-[#050505] border-b border-white/5">
        <div className="container mx-auto">
          <span className="bg-violet-600 text-white text-[10px] font-bold px-2 py-1 rounded mb-4 inline-block uppercase tracking-wider">
            OFFICIAL CATEGORY
          </span>
          <h1 className="text-5xl font-black text-white capitalize mb-2">{categoryName}</h1>
          <p className="text-gray-500">Explore the best deals for {categoryName}. Safe accounts, rare items, and instant delivery.</p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12 flex flex-col lg:flex-row gap-10">
        
        {/* SIDEBAR */}
        <aside className="w-full lg:w-72 shrink-0 bg-[#0a0a0a] border border-white/5 p-6 rounded-3xl h-fit sticky top-24">
          <div className="flex items-center gap-2 mb-6">
            <Filter size={18} className="text-violet-500"/>
            <h3 className="font-bold text-lg">Filters</h3>
          </div>

          <div className="space-y-6">
            {/* Tipo */}
            <div>
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">ITEM TYPE</h4>
              <div className="space-y-2">
                {["Account", "Item", "Currency", "Service"].map((type) => (
                  <label key={type} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedTypes.includes(type) ? 'bg-violet-600 border-violet-600' : 'border-white/20 bg-transparent'}`}>
                      {selectedTypes.includes(type) && <div className="w-2 h-2 bg-white rounded-full"></div>}
                    </div>
                    <input type="checkbox" className="hidden" onChange={() => toggleType(type)} checked={selectedTypes.includes(type)}/>
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Preço */}
            <div>
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">PRICE RANGE</h4>
              <div className="flex gap-2 mb-3">
                 <input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)} className="w-full bg-[#111] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"/>
                 <input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className="w-full bg-[#111] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"/>
              </div>
              <button className="w-full bg-white/5 hover:bg-white/10 text-white text-xs font-bold py-3 rounded-xl transition-colors">Apply Price</button>
            </div>
            
            <div>
               <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">EXTRAS</h4>
               <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Zap size={14} className="text-violet-500" /> Instant Delivery
               </div>
            </div>
          </div>
        </aside>

        {/* LISTA DE PRODUTOS */}
        <main className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-gray-500">Showing <strong className="text-violet-400">{filteredProducts.length}</strong> results for {categoryName}</p>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredProducts.map((product) => (
                <Link 
                  key={product.id} 
                  href={`/product/${product.id}`} // <--- LINK ABSOLUTO CORRIGIDO
                  className="group bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden hover:border-violet-500/50 transition-all hover:translate-y-[-2px]"
                >
                  <div className="h-40 relative overflow-hidden">
                    <img src={product.image || "/placeholder.png"} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm text-[9px] font-bold px-2 py-1 rounded text-white border border-white/10 uppercase">
                      {product.gameType}
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-center gap-1 mb-2">
                       <ShieldCheck size={12} className="text-green-500"/>
                       <span className="text-[10px] font-bold text-green-500 uppercase tracking-wider">VERIFIED</span>
                    </div>
                    <h3 className="font-bold text-white text-base mb-4 line-clamp-1">{product.title}</h3>
                    
                    <div className="flex justify-between items-end border-t border-white/5 pt-3">
                      <div>
                        <p className="text-[9px] text-gray-500 uppercase font-bold mb-0.5">STARTING AT</p>
                        <p className="text-xl font-black text-green-400">${product.price.toFixed(2)}</p>
                      </div>
                      <div className="bg-white text-black p-2 rounded-full hover:bg-violet-500 hover:text-white transition-colors">
                        <ShoppingCart size={16} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl">
              <Tag className="mx-auto text-gray-700 mb-2" size={32}/>
              <p className="text-gray-500 font-medium">No items found.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}