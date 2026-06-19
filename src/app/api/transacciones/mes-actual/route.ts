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

    const transacciones = await prisma.transacciones.findMany({
      where: {
        usuario_id: user.usuario_id,
        fecha: { gte: inicioMes, lte: finMes },
      },
      select: {
        transaccion_id: true,
        fecha: true,
        tipo: true,
        monto: true,
        estado: true,
        saldo_despues: true,
        descripcion: true,
        deuda_id: true,
        categoria: { select: { nombre: true } },
      },
      orderBy: { fecha: "desc" },
    });

    const mapped = transacciones.map((t: any) => ({
      ...t,
      monto: Number(t.monto),
      saldo_despues: t.saldo_despues ? Number(t.saldo_despues) : null,
      fecha: t.fecha.toISOString().split("T")[0],
      categoria: t.categoria.nombre,
    }));

    const ingresos = mapped.filter((t: any) => t.tipo === "Ingreso");
    const egresos = mapped.filter((t: any) => t.tipo === "Egreso");

    const totalIngresos = ingresos.filter((t: any) => t.estado === "pagado").reduce((s: number, t: any) => s + t.monto, 0);
    const totalEgresos = egresos.filter((t: any) => t.estado === "pagado").reduce((s: number, t: any) => s + t.monto, 0);

    const saldoActual = Number(
      (await prisma.usuarios.findUnique({
        where: { usuario_id: user.usuario_id },
        select: { saldo_actual: true },
      }))?.saldo_actual ?? 0
    );

    return NextResponse.json({
      status: 200,
      message: "Transacciones del mes actual",
      mes: String(now.getMonth() + 1).padStart(2, "0"),
      anio: String(now.getFullYear()),
      saldo_actual: saldoActual,
      totales: {
        ingresos_mes: Math.round(totalIngresos * 100) / 100,
        egresos_mes: Math.round(totalEgresos * 100) / 100,
      },
      data: { ingresos, egresos },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error al obtener transacciones del mes" },
      { status: 500 }
    );
  }
}
