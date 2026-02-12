const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Começando a popular o banco...")

  // 1. Limpar banco antigo (opcional, pra não duplicar se rodar 2x)
  try {
    await prisma.order.deleteMany()
    await prisma.product.deleteMany()
    await prisma.user.deleteMany()
    console.log("🗑️  Banco limpo.")
  } catch (e) {
    // Se der erro ao limpar, ignora (banco novo)
  }

  // 2. Criar um Usuário Vendedor
  const seller = await prisma.user.create({
    data: {
      email: "vendedor@bloxmarket.com",
      name: "KingOfTrades_BR",
      password: "123", 
      balance: 500.00,
      avatar: "https://github.com/shadcn.png"
    }
  })

  console.log(`👤 Vendedor criado: ${seller.name}`)

  // 3. Criar Produtos (Um por um para o SQLite não reclamar)
  const products = [
    {
      title: "Kitsune Fruit (Physical)",
      description: "Entrega imediata no Sea 2 ou 3. A fruta mais forte do jogo!",
      price: 35.00,
      image: "https://tr.rbxcdn.com/181467d34e64f0b2f15b6b158580633b/420/420/Image/Png",
      category: "Blox Fruits",
      gameType: "Fruit",
      sellerId: seller.id
    },
    {
      title: "Dragon Fruit (Rework)",
      description: "Guardada para o rework. Valorização garantida.",
      price: 25.50,
      image: "https://static.wikia.nocookie.net/roblox-blox-piece/images/c/c3/Dragon_Fruit.png",
      category: "Blox Fruits",
      gameType: "Fruit",
      sellerId: seller.id
    },
    {
      title: "Conta Level Max + Godhuman",
      description: "Conta com CDK, Soul Guitar e Godhuman. Full Access.",
      price: 120.00,
      image: "https://t4.ftcdn.net/jpg/00/64/67/63/360_F_64676383_LdbmhiNM6Ypzb3FM4PPuFP9rHe7ri8Ju.jpg",
      category: "Blox Fruits",
      gameType: "Account",
      sellerId: seller.id
    },
    {
      title: "Leopard Fruit",
      description: "Spam no PvP garantido. Entrega rápida.",
      price: 18.90,
      image: "https://static.wikia.nocookie.net/roblox-blox-piece/images/2/23/Leopard_Fruit.png",
      category: "Blox Fruits",
      gameType: "Fruit",
      sellerId: seller.id
    }
  ]

  for (const product of products) {
    await prisma.product.create({
      data: product
    })
  }

  console.log("✅ Banco de dados populado com sucesso!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })