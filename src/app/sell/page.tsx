"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, Trash2, Upload, Tag, DollarSign, Package, 
  ChevronLeft, Loader2, CheckCircle, Image as ImageIcon,
  Sparkles, AlertCircle, X 
} from "lucide-react";
import Link from "next/link";

export default function SellPage() {
  const router = useRouter();
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [loading, setLoading] = useState(false);
  
  // States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Fruits");
  const [gameType, setGameType] = useState("Blox Fruits");
  const [mainPrice, setMainPrice] = useState("");
  
  // Sistema de 3 Fotos
  const [selectedFiles, setSelectedFiles] = useState<(File | null)[]>([null, null, null]);
  const [previewUrls, setPreviewUrls] = useState<(string | null)[]>([null, null, null]);
  
  const [variants, setVariants] = useState<{ title: string; price: number; stock: number }[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const newFiles = [...selectedFiles];
      const newPreviews = [...previewUrls];
      newFiles[index] = file;
      newPreviews[index] = URL.createObjectURL(file);
      setSelectedFiles(newFiles);
      setPreviewUrls(newPreviews);
    }
  };

  const removeImage = (index: number) => {
    const newFiles = [...selectedFiles];
    const newPreviews = [...previewUrls];
    newFiles[index] = null;
    newPreviews[index] = null;
    setSelectedFiles(newFiles);
    setPreviewUrls(newPreviews);
  };

  const addVariant = () => setVariants([...variants, { title: "", price: 0, stock: 1 }]);
  const removeVariant = (index: number) => setVariants(variants.filter((_, i) => i !== index));
  const updateVariant = (index: number, field: string, value: any) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setVariants(newVariants);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFiles.some(f => f !== null)) return alert("Please upload at least one photo!");
    
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("gameType", gameType);
    formData.append("price", mainPrice);
    formData.append("variants", JSON.stringify(variants));

    selectedFiles.forEach((file) => {
      if (file) formData.append("images", file);
    });

    try {
      const response = await fetch("/api/products/create", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        router.push("/profile");
        router.refresh();
      }
    } catch (error) {
      alert("Error creating listing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pb-20 pt-28 selection:bg-violet-500/30">
      
      {/* Background Ambient Effects */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-violet-600/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="container mx-auto px-4 max-w-4xl relative z-10"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <Link href="/profile" className="flex items-center gap-2 text-gray-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest group">
            <div className="p-2 rounded-xl bg-white/5 border border-white/5 group-hover:bg-white/10 transition-colors">
              <ChevronLeft size={16} />
            </div>
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600/20 to-blue-600/20 border border-violet-500/20 rounded-full text-violet-400 text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-violet-500/5">
             <Sparkles size={12} className="animate-pulse" /> Create New Listing
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* SECTION 1: VISUAL GALLERY (O MODELO ANTIGO FOI RESTAURADO AQUI) */}
          <div className="bg-[#0f0f0f] border border-white/5 rounded-[40px] p-8 md:p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 blur-3xl rounded-full"></div>
            
            <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
              <ImageIcon className="text-violet-500" size={24} /> Product Gallery
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
              
              {/* Slots de Imagem Estilo Apple */}
              <div className="md:col-span-7 grid grid-cols-3 gap-4">
                {[0, 1, 2].map((idx) => (
                  <div 
                    key={idx}
                    onClick={() => fileInputRefs.current[idx]?.click()}
                    className="aspect-square bg-black border-2 border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:border-violet-500/50 hover:bg-violet-500/5 transition-all group/upload relative overflow-hidden shadow-inner"
                  >
                    <AnimatePresence mode="wait">
                      {previewUrls[idx] ? (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="relative w-full h-full"
                        >
                          <img src={previewUrls[idx]!} className="w-full h-full object-cover" alt="Preview" />
                          <button 
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeImage(idx); }}
                            className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-500 text-white p-1 rounded-full backdrop-blur-md transition-colors z-10"
                          >
                            <X size={12} />
                          </button>
                          <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-lg text-[8px] font-black text-white border border-white/10">
                            PHOTO {idx + 1}
                          </div>
                        </motion.div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 group-hover/upload:scale-110 group-hover/upload:bg-white/10 transition-all">
                            <Upload size={18} className="text-gray-500" />
                          </div>
                          <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Slot {idx + 1}</span>
                        </div>
                      )}
                    </AnimatePresence>
                    <input 
                      type="file" 
                      ref={(el) => { fileInputRefs.current[idx] = el }} 
                      onChange={(e) => handleFileChange(e, idx)} 
                      accept="image/*" 
                      className="hidden" 
                    />
                  </div>
                ))}
              </div>

              {/* Price Block */}
              <div className="md:col-span-5 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Starting Price ($)</label>
                  <div className="relative group/price">
                    <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 text-green-500 group-focus-within/price:scale-110 transition-transform" size={20} />
                    <input 
                      type="number" step="0.01" required value={mainPrice} onChange={(e) => setMainPrice(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-black border border-white/5 rounded-2xl pl-14 pr-6 py-5 text-xl font-black focus:border-green-500/50 outline-none transition-all placeholder:text-gray-800 shadow-inner"
                    />
                  </div>
                </div>
                <div className="p-5 bg-blue-500/5 border border-blue-500/10 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="text-blue-400 shrink-0" size={18} />
                  <p className="text-[9px] text-gray-500 leading-relaxed font-black uppercase tracking-wider">
                    Add up to 3 photos. The first slot will be your main listing image.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: INFORMATION */}
          <div className="bg-[#0f0f0f] border border-white/5 rounded-[40px] p-8 md:p-10 shadow-2xl">
            <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
              <Tag className="text-blue-500" size={24} /> Essential Details
            </h2>
            <div className="grid grid-cols-1 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Listing Title</label>
                <input 
                  required value={title} onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: [V4 FULL] Leopard + Dragon Max Account" 
                  className="w-full bg-black border border-white/5 rounded-2xl px-6 py-5 text-sm font-bold focus:border-violet-500/50 outline-none transition-all shadow-inner"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-black border border-white/5 rounded-2xl px-6 py-5 text-sm font-bold focus:border-violet-500/50 outline-none appearance-none cursor-pointer">
                    <option>Fruits</option><option>Accounts</option><option>Items</option><option>Services</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Game Engine</label>
                  <select value={gameType} onChange={(e) => setGameType(e.target.value)} className="w-full bg-black border border-white/5 rounded-2xl px-6 py-5 text-sm font-bold focus:border-violet-500/50 outline-none appearance-none cursor-pointer">
                    <option>Blox Fruits</option><option>Adopt Me!</option><option>Murder Mystery 2</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Description</label>
                <textarea 
                  required rows={5} value={description} onChange={(e) => setDescription(e.target.value)}
                  placeholder="Use this space to list every detail about your item..." 
                  className="w-full bg-black border border-white/5 rounded-[24px] px-6 py-5 text-sm font-medium focus:border-violet-500/50 outline-none transition-all resize-none shadow-inner"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: VARIANTS */}
          <div className="bg-[#0f0f0f] border border-white/5 rounded-[40px] p-8 md:p-10 shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-black flex items-center gap-3">
                <Package className="text-indigo-400" size={24} /> Inventory Options
              </h2>
              <button 
                type="button" onClick={addVariant}
                className="bg-white text-black px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-all flex items-center gap-2 shadow-xl active:scale-95"
              >
                <Plus size={14}/> Add Option
              </button>
            </div>

            <div className="space-y-4">
              <AnimatePresence>
                {variants.map((v, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-black border border-white/5 p-5 rounded-[24px] items-end group/item relative hover:border-violet-500/20 transition-all shadow-inner"
                  >
                    <div className="md:col-span-5 space-y-2">
                      <label className="text-[8px] font-black text-gray-600 uppercase ml-1">Title</label>
                      <input placeholder="Ex: Account with CDK" value={v.title} onChange={(e) => updateVariant(i, "title", e.target.value)} className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs focus:border-violet-500/50 outline-none" />
                    </div>
                    <div className="md:col-span-3 space-y-2">
                      <label className="text-[8px] font-black text-gray-600 uppercase ml-1">Price</label>
                      <input type="number" value={v.price} onChange={(e) => updateVariant(i, "price", parseFloat(e.target.value))} className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs font-mono" />
                    </div>
                    <div className="md:col-span-3 space-y-2">
                      <label className="text-[8px] font-black text-gray-600 uppercase ml-1">Stock</label>
                      <input type="number" value={v.stock} onChange={(e) => updateVariant(i, "stock", parseInt(e.target.value))} className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-xs" />
                    </div>
                    <div className="md:col-span-1">
                      <button type="button" onClick={() => removeVariant(i)} className="w-full h-[42px] flex items-center justify-center text-red-500/50 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"><Trash2 size={18} /></button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit" 
            disabled={loading} 
            className="w-full py-6 rounded-[32px] text-xl font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-4 shadow-2xl bg-white text-black disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="animate-spin" /> : <><CheckCircle size={24}/> Publish to Marketplace</>}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}