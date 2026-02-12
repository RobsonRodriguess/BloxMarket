import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import ProductFormWizard from "../../components/ProductFormWizard"

export default function SellPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-white py-12 px-6">
      <div className="container mx-auto">
        <Link href="/profile" className="inline-flex items-center gap-2 text-gray-500 hover:text-white mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Dashboard
        </Link>
        
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Create New Listing</h1>
          <p className="text-gray-500">Follow the steps to publish your products to the market.</p>
        </div>

        <ProductFormWizard />
      </div>
    </div>
  )
}