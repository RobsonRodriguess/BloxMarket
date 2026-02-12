"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { 
  Upload, Package, CheckCircle, Gamepad2, Layers, ArrowRight, ArrowLeft, 
  Trash2, Plus, Zap, ShieldCheck, Coins, Image as ImageIcon, Loader2, X, Star
} from "lucide-react"

// --- TYPES ---
interface Variant {
  title: string
  price: string
  stock: number
}

interface Props {
  initialData?: any
  isEditing?: boolean
}

// --- MAIN COMPONENT ---
export default function ProductFormWizard({ initialData, isEditing = false }: Props) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [mounted, setMounted] = useState(false) // For animations

  useEffect(() => setMounted(true), [])

  // --- FORM STATE ---
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    game: initialData?.category || "Blox Fruits",
    type: initialData?.gameType || "Account",
    // Multi-image state
    imageFiles: [] as File[],
    previewUrls: initialData?.images?.map((img: any) => img.url) as string[] || [],
    // Variants state
    variants: initialData?.variants?.map((v: any) => ({
      title: v.title,
      price: v.price.toString(),
      stock: v.stock
    })) || [{ title: "", price: "", stock: 1 }] as Variant[]
  })

  // --- ACTIONS ---
  const handleNext = () => {
    if (step === 1 && !formData.title) return alert("Please enter a product title.")
    if (step === 1 && formData.previewUrls.length === 0) return alert("Please upload at least one cover image.")
    setStep((prev) => Math.min(prev + 1, 4))
  }
  const handleBack = () => setStep((prev) => Math.max(prev - 1, 1))

  // Multi-Image Handler (Max 3)
  const handleImageEvents = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      const availableSlots = 3 - formData.imageFiles.length
      const filesToAdd = newFiles.slice(0, availableSlots)

      if (filesToAdd.length === 0) return alert("Max 3 images allowed.")

      const newPreviews = filesToAdd.map(file => URL.createObjectURL(file))

      setFormData(prev => ({
        ...prev,
        imageFiles: [...prev.imageFiles, ...filesToAdd],
        previewUrls: [...prev.previewUrls, ...newPreviews]
      }))
    }
  }

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      // Only remove from files if it's a new file (not existing URL)
      imageFiles: prev.imageFiles.filter((_, i) => i !== (index - (prev.previewUrls.length - prev.imageFiles.length))),
      previewUrls: prev.previewUrls.filter((_, i) => i !== index)
    }))
  }

  // Variant Handlers
  const addVariant = () => setFormData({ ...formData, variants: [...formData.variants, { title: "", price: "", stock: 1 }] })
  const removeVariant = (index: number) => setFormData({ ...formData, variants: formData.variants.filter((_, i) => i !== index) })
  const updateVariant = (index: number, field: keyof Variant, value: string | number) => {
    const newVars = [...formData.variants]
    // @ts-ignore
    newVars[index][field] = value
    setFormData({ ...formData, variants: newVars })
  }

  // Submit Handler
  async function handleSubmit() {
    setLoading(true)
    const data = new FormData()
    
    data.append("title", formData.title)
    data.append("description", formData.description)
    data.append("category", formData.game)
    data.append("gameType", formData.type)
    // Append multiple images
    formData.imageFiles.forEach(file => data.append("images", file))
    data.append("variantsData", JSON.stringify(formData.variants))

    try {
      const url = isEditing ? `/api/products/${initialData.id}` : "/api/products"
      const method = isEditing ? "PUT" : "POST"
      const res = await fetch(url, { method, body: data })
      
      if (res.ok) {
        setSuccess(true)
        setTimeout(() => { router.push("/profile"); router.refresh() }, 2000)
      } else {
        const err = await res.text()
        alert("Error: " + err)
      }
    } catch (error) { console.error(error) } 
    finally { setLoading(false) }
  }

  // Success State
  if (success) return (
    <div className="fixed inset-0 bg-[#050505] flex items-center justify-center z-50 animate-in fade-in duration-300">
      <div className="bg-[#0f0f0f] p-12 rounded-[40px] text-center border-2 border-green-500/20 shadow-[0_0_100px_-20px_rgba(34,197,94,0.5)] animate-in zoom-in-95 duration-500">
        <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
          <CheckCircle size={40} className="text-green-400" />
        </div>
        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">{isEditing ? "Listing Updated!" : "Published Live!"}</h2>
        <p className="text-gray-400 mt-3 font-medium">Redirecting to dashboard...</p>
      </div>
    </div>
  )

  if (!mounted) return null // Prevents hydration flicker

  return (
    <div className="max-w-4xl mx-auto pb-36 relative">
      
      {/* --- ANIMATED BACKGROUND --- */}
      <div className="fixed inset-0 bg-[#050505] -z-20"></div>
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-900/20 blur-[120px] rounded-full animate-pulse -z-10"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/20 blur-[120px] rounded-full animate-pulse delay-1000 -z-10"></div>

      {/* --- PROGRESS STEPS (Compact & Glowing) --- */}
      <div className="mb-10 px-6">
        <div className="flex justify-between relative max-w-2xl mx-auto">
          <div className="absolute top-1/2 left-0 w-full h-[2px] bg-[#1a1a1a] -z-10 -translate-y-1/2 rounded-full"></div>
          <div 
            className="absolute top-1/2 left-0 h-[2px] bg-gradient-to-r from-violet-600 to-blue-500 shadow-[0_0_15px_rgba(139,92,246,0.6)] -z-10 -translate-y-1/2 rounded-full transition-all duration-700 ease-out" 
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          ></div>
          
          {[
            { id: 1, label: "Details", icon: Package },
            { id: 2, label: "Game Type", icon: Gamepad2 },
            { id: 3, label: "Inventory", icon: Layers },
            { id: 4, label: "Preview", icon: Star }
          ].map((s) => {
            const isActive = step >= s.id;
            return (
              <div 
                key={s.id} 
                className={`flex flex-col items-center gap-3 cursor-pointer group ${step === s.id ? 'scale-110' : 'opacity-70 hover:opacity-100 hover:scale-105'} transition-all duration-300`}
                onClick={() => step > s.id && setStep(s.id)}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500 relative overflow-hidden ${
                  isActive 
                    ? "bg-gradient-to-br from-violet-600 to-blue-600 border-transparent text-white shadow-lg shadow-violet-500/30" 
                    : "bg-[#0a0a0a] border-[#222] text-gray-600 group-hover:border-white/20 group-hover:text-gray-400"
                }`}>
                  <div className={`absolute inset-0 bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ${isActive ? '' : 'hidden'}`}></div>
                  <s.icon size={20} className={step === s.id ? "animate-pulse" : ""} />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest ${isActive ? "text-white" : "text-gray-600"}`}>
                  {s.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* --- MAIN CONTENT CARD (Glassmorphism) --- */}
      <div className="bg-[#0a0a0a]/80 backdrop-blur-xl border border-white/10 rounded-[40px] p-8 md:p-10 min-h-[500px] relative shadow-2xl overflow-hidden">
        
        {/* STEP 1: BASIC INFO & MULTI-IMAGE */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="mb-8">
               <h2 className="text-3xl font-black text-white mb-2 tracking-tight flex items-center gap-3"><Package className="text-violet-500"/> Product Details</h2>
               <p className="text-gray-400 text-sm">Define the core information and upload up to 3 cover images.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* Multi-Image Upload Section */}
              <div className="w-full lg:w-[300px] shrink-0 space-y-4">
                 <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 pl-1">Cover Gallery (Max 3)</label>
                 
                 <div className="grid grid-cols-3 gap-3">
                    {/* Existing Previews */}
                    {formData.previewUrls.map((url, index) => (
                       <div key={index} className="aspect-square relative rounded-xl overflow-hidden border border-white/10 group">
                          <img src={url} className="w-full h-full object-cover" />
                          <button 
                             onClick={(e) => { e.preventDefault(); removeImage(index); }}
                             className="absolute top-1 right-1 bg-red-500/80 p-1 rounded-md text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          >
                             <X size={12} />
                          </button>
                          {index === 0 && <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[8px] font-bold text-center py-0.5 uppercase">Main Cover</div>}
                       </div>
                    ))}
                    
                    {/* Upload Button (Shows only if slots < 3) */}
                    {formData.previewUrls.length < 3 && (
                       <label className="aspect-square bg-[#111] border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-violet-500/50 hover:bg-violet-500/5 transition-all group">
                          <Upload className="text-gray-600 group-hover:text-violet-400 transition-colors" size={20}/>
                          <span className="text-[9px] font-bold text-gray-600 mt-1 uppercase group-hover:text-gray-400">Add +</span>
                          <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageEvents} />
                       </label>
                    )}
                 </div>
                 <p className="text-[10px] text-gray-600 font-medium ml-1">{formData.previewUrls.length}/3 images used. First image is the cover.</p>
              </div>

              {/* Inputs */}
              <div className="flex-1 space-y-6">
                <div className="group">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block pl-1 group-focus-within:text-violet-400 transition-colors">Product Title</label>
                  <input 
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Legendary Blox Fruits Account (Max Level)" 
                    className="w-full bg-[#111] border border-white/10 rounded-2xl px-5 py-4 text-base font-bold text-white focus:border-violet-500 outline-none transition-all shadow-inner placeholder:text-gray-700 placeholder:font-medium" 
                    autoFocus
                  />
                </div>
                <div className="group h-full flex flex-col">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block pl-1 group-focus-within:text-violet-400 transition-colors">Detailed Description</label>
                  <textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows={5} 
                    placeholder="Include details about delivery time, account contents, guarantees, etc." 
                    className="w-full flex-1 bg-[#111] border border-white/10 rounded-2xl px-5 py-4 font-medium text-sm text-gray-300 outline-none focus:border-violet-500 transition-all resize-none shadow-inner placeholder:text-gray-700"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: CATEGORY */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
             <div className="mb-8">
               <h2 className="text-3xl font-black text-white mb-2 tracking-tight flex items-center gap-3"><Gamepad2 className="text-blue-500"/> Categorization</h2>
               <p className="text-gray-400 text-sm">Help buyers find your item correctly.</p>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#111] p-6 rounded-[24px] border border-white/5 hover:border-violet-500/50 group transition-all cursor-pointer shadow-lg hover:shadow-violet-500/10 hover:-translate-y-1">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-violet-500/10 rounded-xl text-violet-500 group-hover:bg-violet-500 group-hover:text-white transition-colors"><Gamepad2 size={24}/></div>
                  <div>
                     <h3 className="text-lg font-bold text-white leading-none">Game Universe</h3>
                     <p className="text-xs text-gray-500 mt-1">Select the game.</p>
                  </div>
                </div>
                <select 
                  value={formData.game}
                  onChange={(e) => setFormData({...formData, game: e.target.value})}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-gray-200 outline-none focus:border-violet-500 cursor-pointer hover:text-white appearance-none"
                  style={{backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23A0A0A0%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2087v118.4c0%205%201.8%209.3%205.4%2012.9a17.6%2017.6%200%200%200%2012.9%205.4h255.6c5%200%209.3-1.8%2012.9-5.4a17.6%2017.6%200%200%200%205.4-12.9V87c0-5-1.8-9.3-5.4-12.9z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '0.7rem'}}
                >
                  <option value="Blox Fruits">Blox Fruits</option>
                  <option value="Adopt Me">Adopt Me</option>
                  <option value="Pet Simulator">Pet Simulator</option>
                  <option value="Clash Royale">Clash Royale</option>
                </select>
              </div>

              <div className="bg-[#111] p-6 rounded-[24px] border border-white/5 hover:border-blue-500/50 group transition-all cursor-pointer shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors"><Layers size={24}/></div>
                  <div>
                     <h3 className="text-lg font-bold text-white leading-none">Product Type</h3>
                     <p className="text-xs text-gray-500 mt-1">What are you selling?</p>
                  </div>
                </div>
                <select 
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-gray-200 outline-none focus:border-blue-500 cursor-pointer hover:text-white appearance-none"
                  style={{backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23A0A0A0%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2087v118.4c0%205%201.8%209.3%205.4%2012.9a17.6%2017.6%200%200%200%2012.9%205.4h255.6c5%200%209.3-1.8%2012.9-5.4a17.6%2017.6%200%200%200%205.4-12.9V87c0-5-1.8-9.3-5.4-12.9z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '0.7rem'}}
                >
                  <option value="Account">Account</option>
                  <option value="Item">Item / Skin</option>
                  <option value="Currency">Currency</option>
                  <option value="Service">Service</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: INVENTORY */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 flex flex-col h-full">
            <div className="flex justify-between items-end mb-8">
               <div>
                  <h2 className="text-3xl font-black text-white mb-2 tracking-tight flex items-center gap-3"><Layers className="text-green-500"/> Inventory & Pricing</h2>
                  <p className="text-gray-400 text-sm">Add the specific options you are selling.</p>
               </div>
               <button onClick={addVariant} className="group bg-white text-black hover:bg-violet-50 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95 shadow-lg hover:shadow-xl">
                 <Plus size={16} className="group-hover:rotate-90 transition-transform"/> Add Option
               </button>
            </div>
            
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {formData.variants.map((variant, index) => (
                <div key={index} className="group flex items-center gap-3 bg-[#111] p-3 rounded-2xl border border-white/5 hover:border-violet-500/30 transition-all hover:shadow-md animate-in slide-in-from-bottom-2" style={{animationDelay: `${index * 100}ms`}}>
                  {/* Title Input */}
                  <div className="flex-1 relative">
                    <Zap size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 group-hover:text-violet-500 transition-colors"/>
                    <input 
                      value={variant.title}
                      onChange={(e) => updateVariant(index, 'title', e.target.value)}
                      placeholder="Option Title (e.g. Level 2550 Account)" 
                      className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-10 pr-3 py-3 text-sm font-bold text-white focus:border-violet-500 outline-none transition-all placeholder:text-gray-700"
                    />
                  </div>
                  
                  {/* Price Input */}
                  <div className="w-28 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500 font-bold">$</span>
                    <input 
                      type="number" step="0.01"
                      value={variant.price}
                      onChange={(e) => updateVariant(index, 'price', e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-8 pr-3 py-3 text-sm font-black text-green-400 focus:border-green-500 outline-none transition-all text-right placeholder:text-gray-700"
                      placeholder="0.00"
                    />
                  </div>
                  
                  {/* Stock Input */}
                  <div className="w-20 relative group/stock">
                     <Layers size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 group-hover/stock:text-blue-500 transition-colors"/>
                     <input 
                      type="number"
                      value={variant.stock}
                      onChange={(e) => updateVariant(index, 'stock', Number(e.target.value))}
                      className="w-full bg-[#0a0a0a] border border-white/5 rounded-xl pl-8 pr-2 py-3 text-sm font-bold text-white focus:border-blue-500 outline-none transition-all text-center"
                      placeholder="Qty"
                    />
                  </div>

                  {/* Delete Button */}
                  <button 
                    onClick={() => removeVariant(index)} 
                    className="p-3 bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all shrink-0 active:scale-90"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              
              {formData.variants.length === 0 && (
                <div className="text-center py-16 border-2 border-dashed border-white/5 rounded-[24px] text-gray-500 flex flex-col items-center gap-3">
                  <Package size={32} className="text-gray-700"/>
                  <p className="text-sm font-bold">Your inventory is empty.</p>
                  <p className="text-xs">Click "Add Option" to start.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: PREVIEW */}
        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500 flex flex-col items-center">
            <div className="text-center mb-8">
               <h2 className="text-3xl font-black text-white mb-2 tracking-tight flex items-center justify-center gap-3"><Star className="text-yellow-500"/> Final Preview</h2>
               <p className="text-gray-400 text-sm">This is how your listing will appear to buyers.</p>
            </div>
            
            <div className="bg-[#111] rounded-[32px] overflow-hidden border border-white/10 w-full max-w-[400px] shadow-2xl relative group hover:scale-[1.02] transition-all duration-500">
              <div className="h-52 w-full bg-black relative">
                 {formData.previewUrls.length > 0 ? (
                   <img src={formData.previewUrls[0]} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                 ) : <div className="w-full h-full bg-gray-900/50 flex items-center justify-center text-gray-600 text-xs font-bold uppercase tracking-widest">No Cover</div>}
                 
                 {/* Badges */}
                 <div className="absolute top-4 left-4 flex gap-2">
                    <div className="bg-black/60 backdrop-blur-xl text-white text-[9px] font-black px-3 py-1 rounded-full uppercase border border-white/10 flex items-center gap-1">
                        <Gamepad2 size={10} className="text-violet-400"/> {formData.game}
                    </div>
                 </div>
                 <div className="absolute bottom-4 left-4">
                    <div className="bg-violet-600 text-white text-[10px] font-black px-3 py-1.5 rounded-lg uppercase shadow-lg">
                        {formData.type}
                    </div>
                 </div>
                 {formData.previewUrls.length > 1 && (
                   <div className="absolute bottom-4 right-4 bg-black/60 text-white text-[9px] font-bold px-2 py-1 rounded-md border border-white/10">
                     +{formData.previewUrls.length - 1} photos
                   </div>
                 )}
              </div>
              
              <div className="p-6">
                 <h3 className="text-2xl font-black text-white mb-3 leading-tight">{formData.title || "Untitled Product"}</h3>
                 <p className="text-gray-400 text-sm mb-6 line-clamp-3 leading-relaxed font-medium">{formData.description || "No description provided."}</p>
                 
                 <div className="bg-[#0a0a0a] rounded-2xl p-5 border border-white/5 shadow-inner">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/5">
                      <p className="text-[10px] text-gray-500 uppercase font-black flex items-center gap-2"><Coins size={14} className="text-yellow-500"/> Purchasing Options</p>
                      <p className="text-[10px] text-gray-500 font-bold bg-white/5 px-2 py-1 rounded-md">{formData.variants.length} Available</p>
                    </div>
                    <div className="space-y-2.5">
                      {formData.variants.filter(v => v.title && v.price).slice(0, 3).map((v, i) => (
                        <div key={i} className="flex justify-between items-center bg-[#141414] p-2.5 rounded-xl border border-white/5">
                          <span className="text-gray-200 font-bold text-xs truncate pr-4 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-violet-500"></div> {v.title}
                          </span>
                          <span className="text-green-400 font-black text-sm whitespace-nowrap">${parseFloat(v.price).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    {formData.variants.length > 3 && (
                      <p className="text-[10px] text-center mt-4 text-violet-400 font-black uppercase tracking-wider cursor-pointer hover:text-white transition-colors">
                        + See {formData.variants.length - 3} more options
                      </p>
                    )}
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* --- FIXED BOTTOM NAVIGATION BAR --- */}
      <div className="fixed bottom-0 left-0 w-full bg-[#0a0a0a]/80 backdrop-blur-xl border-t border-white/10 p-5 z-40 animate-in slide-in-from-bottom-full duration-700">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
           {step > 1 ? (
             <button onClick={handleBack} className="group text-gray-400 hover:text-white text-sm font-bold flex items-center gap-3 px-5 py-3 rounded-xl hover:bg-white/5 transition-all">
               <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform"/> Back
             </button>
           ) : <div className="w-24"></div>}

           {step < 4 ? (
             <button onClick={handleNext} className="group bg-white text-black px-8 py-3 rounded-xl text-sm font-black hover:bg-violet-100 transition-all flex items-center gap-3 shadow-lg hover:shadow-violet-500/20 hover:text-violet-900">
               Next Step <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform"/>
             </button>
           ) : (
             <button onClick={handleSubmit} disabled={loading} className="group bg-gradient-to-r from-violet-600 to-blue-600 text-white px-10 py-3 rounded-xl text-sm font-black hover:from-violet-500 hover:to-blue-500 transition-all flex items-center gap-3 shadow-lg shadow-violet-600/30 hover:scale-105 hover:shadow-violet-600/50 disabled:opacity-50 disabled:scale-100">
               {loading ? <Loader2 className="animate-spin" size={18}/> : <><CheckCircle size={18} className="group-hover:rotate-12 transition-transform"/> {isEditing ? "UPDATE LISTING" : "PUBLISH NOW"}</>}
             </button>
           )}
        </div>
      </div>

    </div>
  )
}