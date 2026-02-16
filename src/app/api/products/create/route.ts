import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "../../../../lib/db";
import { authOptions } from "../../auth/[...nextauth]/route";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return new NextResponse("Unauthorized", { status: 401 });

    const formData = await req.formData();
    const files = formData.getAll("images") as File[];
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const price = parseFloat(formData.get("price") as string);
    const variants = JSON.parse(formData.get("variants") as string);
    const category = formData.get("category") as string;
    const gameType = formData.get("gameType") as string;

    // 1. Criar pasta de uploads se não existir
    const uploadDir = path.join(process.cwd(), "public/uploads");
    try { await mkdir(uploadDir, { recursive: true }); } catch (e) {}

    const imageUrls: string[] = [];

    // 2. Salvar cada arquivo individualmente
    for (const file of files) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filename = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
      const publicPath = path.join(uploadDir, filename);
      await writeFile(publicPath, buffer);
      imageUrls.push(`/uploads/${filename}`);
    }

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    // 3. SALVAR NO BANCO (Vinculando à tabela ProductImage)
    const product = await db.product.create({
      data: {
        title,
        description,
        category,
        gameType,
        price,
        sellerId: user.id,
        // Cria as imagens na tabela relacionada
        images: {
          create: imageUrls.map(url => ({ url }))
        },
        // Cria as variantes
        variants: {
          create: variants.map((v: any) => ({
            title: v.title,
            price: v.price,
            stock: v.stock
          }))
        }
      }
    });

    return NextResponse.json(product);

  } catch (error) {
    console.error("UPLOAD_ERROR", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}