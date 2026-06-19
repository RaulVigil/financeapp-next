import { prisma } from "@/lib/db";
import { getUserFromHeaders, unauthorizedResponse } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const user = await getUserFromHeaders(request);
  if (!user) return unauthorizedResponse();

  try {
    const categorias = await prisma.categorias.findMany({
      select: { categoria_id: true, nombre: true },
      orderBy: { nombre: "asc" },
    });

    return NextResponse.json({
      status: 200,
      message: "Listado de categorías",
      data: categorias,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error al obtener categorías" },
      { status: 500 }
    );
  }
}
