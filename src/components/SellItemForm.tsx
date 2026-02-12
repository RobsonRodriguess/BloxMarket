"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Upload, DollarSign, Package, Loader2, CheckCircle, Plus, Trash2, Image as ImageIcon, Layers } from "lucide-react"

export default function SellItemForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  
  // Estado para Múltiplas Imagens
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])

  // Estado para Variações (Itens do Anúncio)
  const [variants, setVariants] = useState([{ title: "", price: "", stock: 1 }])

  // Lógica de Imagens
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files)
      setSelectedFiles((prev) => [...prev, ...filesArray])

      const newPreviews = filesArray.map((file) => URL.createObjectURL(file))
      setImagePreviews((prev) => [...prev, ...newPreviews])
    }
  }

  // Lógica de Variações
  const addVariant = () => {
    setVariants([...variants, { title: "", price: "", stock: 1 }])
  }

  const removeVariant = (index: number) => {
    const newVariants = variants.filter((_, i) => i !== index)
    setVariants(newVariants)
  }

  const updateVariant = (index: number, field: string, value: any) => {
    const newVariants = [...variants]
    // @ts-ignore
    newVariants[index][field] = value
    setVariants(newVariants)
  }

  // Envio do Formulário
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    
    // Anexar as imagens manualmente ao FormData
    selectedFiles.forEach((file) => {
      formData.append("images", file)
    })

    // Enviar as variantes como JSON stringify (truque para mandar array complexo no FormData)
    formData.append("variantsData", JSON.stringify(variants))

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => { router.push("/profile"); router.refresh() }, 2000)
      } else {
        alert("Erro ao criar anúncio. Verifique os campos.")
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <div className="bg-[#0a0a0a] border-2 border-green-500/20 p-20 rounded-[40px] text-center shadow-2xl animate-in zoom-in">
      <CheckCircle size={60} className="text-green-500 mx-auto mb-6" />
      <h2 className="text-3xl font-black text-white uppercase">Anúncio Publicado!</h2>
      <p className="text-gray-400 mt-2">Seus itens já estão disponíveis para venda.</p>
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      
      {/* SEÇÃO 1: DETALHES PRINCIPAIS */}
      <div className="bg-[#0f0f0f] border border-white/5 p-8 rounded-[32px] shadow-lg">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <Package className="text-violet-500"/> Detalhes do Anúncio
        </h2>
        
        <div className="space-y-6">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Título do Anúncio</label>
            <input name="title" placeholder="Ex: Loja de Contas Blox Fruits (Várias Opções)" className="w-full bg-[#141414] border border-white/5 rounded-xl px-5 py-4 font-bold text-white outline-none focus:border-violet-500" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Categoria</label>
              <select name="category" className="w-full bg-[#141414] border border-white/5 rounded-xl px-4 py-4 focus:border-violet-500 outline-none font-bold text-gray-300">
                <option value="Blox Fruits">Blox Fruits</option>
                <option value="Adopt Me">Adopt Me</option>
                <option value="Accounts">Contas Gerais</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Tipo</label>
              <select name="gameType" className="w-full bg-[#141414] border border-white/5 rounded-xl px-4 py-4 focus:border-violet-500 outline-none font-bold text-gray-300">
                <option value="Conta">Conta</option>
                <option value="Item">Item</option>
                <option value="Serviço">Serviço</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Descrição Geral</label>
            <textarea name="description" rows={4} placeholder="Descreva como funciona a entrega, horários, etc..." className="w-full bg-[#141414] border border-white/5 rounded-xl px-5 py-4 font-medium text-gray-300 outline-none focus:border-violet-500 resize-none"></textarea>
          </div>
        </div>
      </div>

      {/* SEÇÃO 2: IMAGENS (CARROSSEL) */}
      <div className="bg-[#0f0f0f] border border-white/5 p-8 rounded-[32px] shadow-lg">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <ImageIcon className="text-violet-500"/> Galeria de Imagens
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {imagePreviews.map((src, idx) => (
            <div key={idx} className="aspect-square rounded-xl overflow-hidden border border-white/10 relative group">
              <img src={src} className="w-full h-full object-cover" />
              <button type="button" onClick={() => { /* Lógica de remover img */ }} className="absolute top-1 right-1 bg-red-500 p-1 rounded text-white opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={12}/></button>
            </div>
          ))}
          
          <label className="aspect-square bg-[#141414] border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-violet-500/50 hover:bg-violet-500/5 transition-all">
            <Upload className="text-gray-500 mb-2" size={24} />
            <span className="text-[10px] font-bold text-gray-500 uppercase">Add Foto</span>
            <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageChange} />
          </label>
        </div>
      </div>

      {/* SEÇÃO 3: VARIAÇÕES (ITENS À VENDA) */}
      <div className="bg-[#0f0f0f] border border-white/5 p-8 rounded-[32px] shadow-lg border-l-4 border-l-violet-600">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="text-violet-500"/> Itens à Venda
          </h2>
          <button type="button" onClick={addVariant} className="text-xs bg-violet-600 hover:bg-violet-500 text-white px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 transition-colors">
            <Plus size={14}/> Adicionar Item
          </button>
        </div>

        <div className="space-y-3">
          {variants.map((variant, index) => (
            <div key={index} className="flex flex-col md:flex-row gap-3 bg-[#141414] p-4 rounded-xl items-start md:items-center animate-in slide-in-from-left-2">
              <div className="flex-1 w-full">
                <input 
                  placeholder="Ex: Level 2550 + Godhuman (Sem Vínculo)" 
                  value={variant.title}
                  onChange={(e) => updateVariant(index, 'title', e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/5 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
                  required
                />
              </div>
              <div className="w-32">
                 <div className="relative">
                    <span className="absolute left-3 top-2 text-gray-500 text-xs">$</span>
                    <input 
                      type="number" 
                      placeholder="Preço"
                      step="0.01"
                      value={variant.price}
                      onChange={(e) => updateVariant(index, 'price', e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-white/5 rounded-lg pl-6 pr-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
                      required
                    />
                 </div>
              </div>
               <div className="w-24">
                  <input 
                    type="number" 
                    placeholder="Estoque"
                    value={variant.stock}
                    onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-white/5 rounded-lg px-3 py-2 text-sm text-white focus:border-violet-500 outline-none"
                    required
                  />
              </div>
              <button 
                type="button" 
                onClick={() => removeVariant(index)}
                className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                disabled={variants.length === 1}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button type="submit" disabled={loading} className="w-full bg-white text-black font-black py-5 rounded-[24px] shadow-xl hover:scale-[1.01] transition-transform flex items-center justify-center gap-3 text-lg">
        {loading ? <Loader2 className="animate-spin" /> : "PUBLICAR ANÚNCIO NO MARKETPLACE"}
      </button>
    </form>
  )
}