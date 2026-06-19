import { prisma } from "@/lib/db";
import { getUserFromHeaders, unauthorizedResponse } from "@/lib/auth";
import { NextResponse } from "next/server";

// GET /api/deudas — Lista simple de deudas
export async function GET(request: Request) {
  const user = await getUserFromHeaders(request);
  if (!user) return unauthorizedResponse();

  try {
    const deudas = await prisma.deudas.findMany({
      where: { usuario_id: user.usuario_id },
      orderBy: { fecha_inicio: "desc" },
    });

    return NextResponse.json({
      status: 200,
      message: "Listado de deudas",
      data: deudas.map((d: any) => ({
        ...d,
        monto_total_inicial: Number(d.monto_total_inicial),
        cuota_mensual: Number(d.cuota_mensual),
        saldo_pendiente: Number(d.saldo_pendiente),
        fecha_inicio: d.fecha_inicio.toISOString().split("T")[0],
        fecha_vencimiento: d.fecha_vencimiento?.toISOString().split("T")[0] ?? null,
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error al obtener deudas" },
      { status: 500 }
    );
  }
}

// POST /api/deudas — Crear nueva deuda
export async function POST(request: Request) {
  const user = await getUserFromHeaders(request);
  if (!user) return unauthorizedResponse();

  try {
    const json = await request.json();
    const { nombre_deuda, tipo_deuda, monto_total_inicial, cuota_mensual, fecha_inicio, fecha_vencimiento } = json;

    if (!nombre_deuda || !tipo_deuda || !monto_total_inicial) {
      return NextResponse.json(
        { status: 400, message: "nombre_deuda, tipo_deuda y monto_total_inicial son obligatorios" },
        { status: 400 }
      );
    }

    if (!["Pagar", "Cobrar"].includes(tipo_deuda)) {
      return NextResponse.json(
        { status: 400, message: "tipo_deuda debe ser Pagar o Cobrar" },
        { status: 400 }
      );
    }

    const monto = Number(monto_total_inicial);
    if (monto <= 0) {
      return NextResponse.json(
        { status: 400, message: "El monto debe ser mayor a 0" },
        { status: 400 }
      );
    }

    const deuda = await prisma.deudas.create({
      data: {
        usuario_id: user.usuario_id,
        nombre_deuda,
        tipo_deuda,
        monto_total_inicial: monto,
        saldo_pendiente: monto,
        cuota_mensual: tipo_deuda === "Pagar" ? Number(cuota_mensual ?? 0) : 0,
        fecha_inicio: fecha_inicio ? new Date(fecha_inicio) : new Date(),
        fecha_vencimiento: fecha_vencimiento ? new Date(fecha_vencimiento) : null,
        estado: "Activa",
      },
    });

    return NextResponse.json(
      { status: 201, message: "Deuda creada correctamente", data: deuda },
      { status: 201 }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error al crear la deuda" },
      { status: 500 }
    );
  }
}
