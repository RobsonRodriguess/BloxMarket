import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { db } from "../../../lib/db"

export async function POST(req: Request) {
  const session = await getServerSession()
  
  // 1. Proteção de Rota
  if (!session?.user?.email) {
    return new NextResponse("Não autorizado. Faça login para comprar.", { status: 401 })
  }

  try {
    const { productId, variantId } = await req.json()

    // 2. Buscar o comprador no banco pelo e-mail da sessão
    const buyer = await db.user.findUnique({
      where: { email: session.user.email }
    })

    if (!buyer) return new NextResponse("Usuário não encontrado.", { status: 404 })

    // 3. Buscar o produto e a variante para validar o preço real (segurança)
    const product = await db.product.findUnique({
      where: { id: productId },
      include: { variants: true }
    })

    if (!product) return new NextResponse("Produto não encontrado.", { status: 404 })

    // Define o preço: Se houver variante, usa o preço dela. Se não, usa o do produto.
    let finalPrice = product.price
    if (variantId) {
      const variant = product.variants.find(v => v.id === variantId)
      if (variant) finalPrice = variant.price
    }

    // 4. Criar o Pedido (Order)
    const order = await db.order.create({
      data: {
        amount: finalPrice,
        status: "PENDING",
        paymentMethod: "PIX", // Definindo PIX como padrão inicial
        buyerId: buyer.id,
        productId: product.id,
        variantId: variantId || null,
      }
    })

    // Retorna o ID do pedido para redirecionar o usuário
    return NextResponse.json({ 
      orderId: order.id, 
      message: "Pedido gerado com sucesso!" 
    })

  } catch (error) {
    console.error("CHECKOUT_ERROR:", error)
    return new NextResponse("Erro interno ao processar checkout.", { status: 500 })
  }
}