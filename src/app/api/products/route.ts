import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { db } from "../../../lib/db"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

// --- MÉTODO GET: O FRONTEND CHAMA ISSO PARA PEGAR OS PRODUTOS ---
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const categorySlug = searchParams.get("category")
    const search = searchParams.get("search")

    // Traduz o slug da URL para o nome no banco (ex: blox-fruits -> Blox Fruits)
    const categoryName = categorySlug ? categorySlug.replace(/-/g, ' ') : null

    const products = await db.product.findMany({
      where: {
        AND: [
          // Filtro por Categoria
          categoryName ? {
            category: { contains: categoryName } 
          } : {},
          // Filtro por Busca (Título)
          search ? {
            title: { contains: search } 
          } : {}
        ]
      },
      include: { variants: true },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error("GET API ERROR:", error)
    return NextResponse.json([], { status: 500 })
  }
}

// --- MÉTODO POST: PARA CRIAR PRODUTOS (MANTIDO DO SEU CÓDIGO) ---
export async function POST(req: Request) {
  const session = await getServerSession()
  if (!session?.user?.email) return new NextResponse("Unauthorized", { status: 401 })

  try {
    const formData = await req.formData()
    
    const title = formData.get("title") as string
    const category = formData.get("category") as string
    const gameType = formData.get("gameType") as string
    const description = formData.get("description") as string
    const variantsRaw = formData.get("variantsData") as string
    let variants = JSON.parse(variantsRaw)

    variants = variants.filter((v: any) => 
      v.title && v.title.trim() !== "" && 
      v.price && !isNaN(parseFloat(v.price))
    )

    if (variants.length === 0) {
      return new NextResponse("Erro: Adicione pelo menos um item válido.", { status: 400 })
    }

    const images = formData.getAll("images") as File[]
    const imageUrls: string[] = []

    if (images.length > 0) {
      const uploadDir = path.join(process.cwd(), "public", "uploads")
      try { await mkdir(uploadDir, { recursive: true }) } catch (e) {}

      for (const file of images) {
        if (file.size === 0) continue
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}-${file.name.replaceAll(" ", "_")}`
        await writeFile(path.join(uploadDir, filename), buffer)
        imageUrls.push(`/uploads/${filename}`)
      }
    }

    const mainImage = imageUrls.length > 0 ? imageUrls[0] : "/placeholder.png"
    const prices = variants.map((v: any) => parseFloat(v.price))
    const minPrice = Math.min(...prices)

    const product = await db.product.create({
      data: {
        title,
        description,
        category,
        gameType,
        price: minPrice,
        image: mainImage,
        seller: { connect: { email: session.user.email } },
        images: {
          create: imageUrls.map(url => ({ url }))
        },
        variants: {
          create: variants.map((v: any) => ({
            title: v.title,
            price: parseFloat(v.price),
            stock: parseInt(v.stock) || 1
          }))
        }
      }
    })

    return NextResponse.json(product)

  } catch (error) {
    console.error("POST API ERROR:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}