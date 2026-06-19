import { prisma } from "@/lib/db";
import { getUserFromHeaders, unauthorizedResponse } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const user = await getUserFromHeaders(request);
  if (!user) return unauthorizedResponse();

  try {
    const now = new Date();
    const inicioMes = new Date(now.getFullYear(), now.getMonth(), 1);
    const finMes = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // ── Gráfica de Dona: egresos del mes por categoría ──
    const gastosPorCategoria = await prisma.transacciones.groupBy({
      by: ["categoria_id"],
      where: {
        usuario_id: user.usuario_id,
        tipo: "Egreso",
        estado: "pagado",
        fecha: { gte: inicioMes, lte: finMes },
      },
      _sum: { monto: true },
      orderBy: { _sum: { monto: "desc" } },
    });

    const categoriasMap = new Map(
      (await prisma.categorias.findMany()).map((c: any) => [c.categoria_id, c.nombre])
    );

    const gastosData = gastosPorCategoria.map((g: any) => ({
      nombre: categoriasMap.get(g.categoria_id) || "Otros",
      valor: Number(g._sum.monto ?? 0),
    }));

    // ── Gráfica de Barras: flujo de caja últimos 6 meses ──
    const mesesNombres = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const flujoCaja: { name: string; ingresos: number; egresos: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mesFin = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const nombreMes = mesesNombres[d.getMonth()];

      const [ingresos, egresos] = await Promise.all([
        prisma.transacciones.aggregate({
          where: {
            usuario_id: user.usuario_id,
            tipo: "Ingreso",
            estado: "pagado",
            fecha: { gte: d, lte: mesFin },
          },
          _sum: { monto: true },
        }),
        prisma.transacciones.aggregate({
          where: {
            usuario_id: user.usuario_id,
            tipo: "Egreso",
            estado: "pagado",
            fecha: { gte: d, lte: mesFin },
          },
          _sum: { monto: true },
        }),
      ]);

      flujoCaja.push({
        name: nombreMes,
        ingresos: Number(ingresos._sum.monto ?? 0),
        egresos: Number(egresos._sum.monto ?? 0),
      });
    }

    return NextResponse.json({
      status: 200,
      message: "Datos para gráficas obtenidos correctamente",
      data: {
        gastosCategoria: gastosData,
        flujoCaja,
      },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error al obtener datos de gráficas" },
      { status: 500 }
    );
  }
}
