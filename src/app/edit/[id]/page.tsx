import { getServerSession } from "next-auth"
import { notFound, redirect } from "next/navigation"
import { db } from "../../../lib/db" // Caminho correto
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import ProductFormWizard from "../../../components/ProductFormWizard" // Reutiliza o mesmo componente!

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession()
  const { id } = await params

  if (!session?.user?.email) redirect("/login")

  // Busca TUDO: Produto + Variantes
  const product = await db.product.findUnique({
    where: { id },
    include: { variants: true, seller: true }
  })

  if (!product || product.seller.email !== session.user.email) {
    return notFound()
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white py-12 px-6">
      <div className="container mx-auto">
        <Link href="/profile" className="inline-flex items-center gap-2 text-gray-500 hover:text-white mb-8 transition-colors">
          <ArrowLeft size={20} /> Cancel Editing
        </Link>

        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Edit Listing</h1>
          <p className="text-gray-500">Update images, prices, and inventory.</p>
        </div>

        {/* Passa os dados existentes e ativa o modo Edição */}
        <ProductFormWizard initialData={product} isEditing={true} />
      </div>
    </div>
  )
}