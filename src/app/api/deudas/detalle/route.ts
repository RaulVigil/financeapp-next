import { prisma } from "@/lib/db";
import { getUserFromHeaders, unauthorizedResponse } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const user = await getUserFromHeaders(request);
  if (!user) return unauthorizedResponse();

  try {
    const deudas = await prisma.deudas.findMany({
      where: { usuario_id: user.usuario_id },
      orderBy: { fecha_inicio: "desc" },
    });

    const deudasCobrar: unknown[] = [];
    const deudasPagar: unknown[] = [];
    let totalCobrar = 0;
    let totalPagar = 0;

    for (const deuda of deudas) {
      const transacciones = await prisma.transacciones.findMany({
        where: { deuda_id: deuda.deuda_id },
        select: {
          transaccion_id: true,
          fecha: true,
          tipo: true,
          monto: true,
          estado: true,
          saldo_despues: true,
          descripcion: true,
        },
        orderBy: { fecha: "asc" },
      });

      const deudaData = {
        ...deuda,
        monto_total_inicial: Number(deuda.monto_total_inicial),
        cuota_mensual: Number(deuda.cuota_mensual),
        saldo_pendiente: Number(deuda.saldo_pendiente),
        fecha_inicio: deuda.fecha_inicio.toISOString().split("T")[0],
        fecha_vencimiento: deuda.fecha_vencimiento?.toISOString().split("T")[0] ?? null,
        transacciones: transacciones.map((t: any) => ({
          ...t,
          monto: Number(t.monto),
          saldo_despues: t.saldo_despues ? Number(t.saldo_despues) : null,
          fecha: t.fecha.toISOString().split("T")[0],
        })),
      };

      const pendiente = Number(deuda.saldo_pendiente);
      if (deuda.tipo_deuda === "Cobrar") {
        totalCobrar += pendiente;
        deudasCobrar.push(deudaData);
      } else {
        totalPagar += pendiente;
        deudasPagar.push(deudaData);
      }
    }

    return NextResponse.json({
      status: 200,
      message: "Detalle de deudas del usuario",
      totales: {
        cobrar: Math.round(totalCobrar * 100) / 100,
        pagar: Math.round(totalPagar * 100) / 100,
      },
      data: {
        cobrar: deudasCobrar,
        pagar: deudasPagar,
      },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error al obtener detalle de deudas" },
      { status: 500 }
    );
  }
}
