import { prisma } from "@/lib/db";
import { getUserFromHeaders, unauthorizedResponse } from "@/lib/auth";
import { NextResponse } from "next/server";

// POST /api/transacciones — Crear nueva transacción
export async function POST(request: Request) {
  const authUser = await getUserFromHeaders(request);
  if (!authUser) return unauthorizedResponse();

  try {
    const json = await request.json();
    const { usuario_id, tipo, monto, categoria_id, estado: estadoReq, descripcion, deuda_id, fecha } = json;

    if (!usuario_id || !tipo || !monto || !categoria_id) {
      return NextResponse.json(
        { status: 400, message: "Faltan datos requeridos: usuario_id, tipo, monto, categoria_id" },
        { status: 400 }
      );
    }

    const montoNum = Number(monto);
    let estado = estadoReq ?? "pendiente";

    // Ingreso siempre pagado
    if (tipo === "Ingreso") estado = "pagado";

    // Transacción atómica
    const result = await prisma.$transaction(async (tx: any) => {
      const usuario = await tx.usuarios.findUnique({ where: { usuario_id } });
      if (!usuario) throw new Error("Usuario no encontrado");

      const saldoActual = Number(usuario.saldo_actual);
      let nuevoSaldo = saldoActual;

      // Obtener deuda si existe
      let deuda = null;
      if (deuda_id) {
        deuda = await tx.deudas.findUnique({ where: { deuda_id } });
      }

      // Calcular saldo solo si está pagado
      if (estado === "pagado") {
        if (!deuda) {
          nuevoSaldo = tipo === "Ingreso" ? saldoActual + montoNum : saldoActual - montoNum;
        } else {
          if (deuda.tipo_deuda === "Cobrar") {
            nuevoSaldo = saldoActual + montoNum;
          } else {
            nuevoSaldo = saldoActual - montoNum;
          }
        }
      }

      // Crear transacción
      const transaccion = await tx.transacciones.create({
        data: {
          usuario_id,
          fecha: fecha ? new Date(fecha) : new Date(),
          tipo,
          monto: montoNum,
          estado,
          saldo_despues: estado === "pagado" ? nuevoSaldo : null,
          descripcion: descripcion ?? "",
          categoria_id,
          deuda_id: deuda_id ?? null,
        },
      });

      // Actualizar saldo usuario
      if (estado === "pagado") {
        await tx.usuarios.update({
          where: { usuario_id },
          data: { saldo_actual: nuevoSaldo },
        });
      }

      // Actualizar deuda
      if (estado === "pagado" && deuda) {
        const nuevoSaldoDeuda = Math.max(0, Number(deuda.saldo_pendiente) - montoNum);
        const estadoDeuda = nuevoSaldoDeuda === 0 ? "Pagada" : "Activa";

        await tx.deudas.update({
          where: { deuda_id: deuda.deuda_id },
          data: { saldo_pendiente: nuevoSaldoDeuda, estado: estadoDeuda },
        });
      }

      return { transaccion, nuevoSaldo };
    });

    return NextResponse.json(
      {
        status: 201,
        message: "Transacción registrada correctamente",
        estado,
        nuevo_saldo_usuario: estado === "pagado" ? result.nuevoSaldo : null,
      },
      { status: 201 }
    );
  } catch (e) {
    console.error(e);
    const message = e instanceof Error ? e.message : "Error al procesar la transacción";
    return NextResponse.json(
      { status: 500, message },
      { status: 500 }
    );
  }
}

// GET /api/transacciones — Todas las transacciones
export async function GET(request: Request) {
  const user = await getUserFromHeaders(request);
  if (!user) return unauthorizedResponse();

  try {
    const transacciones = await prisma.transacciones.findMany({
      where: { usuario_id: user.usuario_id },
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

    const ingresosMonto = ingresos.filter((t: any) => t.estado === "pagado").reduce((s: number, t: any) => s + t.monto, 0);
    const egresosMonto = egresos.filter((t: any) => t.estado === "pagado").reduce((s: number, t: any) => s + t.monto, 0);

    const saldoActual = Number(
      (await prisma.usuarios.findUnique({
        where: { usuario_id: user.usuario_id },
        select: { saldo_actual: true },
      }))?.saldo_actual ?? 0
    );

    return NextResponse.json({
      status: 200,
      message: "Todas las transacciones del usuario",
      saldo_actual: saldoActual,
      totales: {
        ingresos: ingresos.length,
        egresos: egresos.length,
        ingresos_monto: Math.round(ingresosMonto * 100) / 100,
        egresos_monto: Math.round(egresosMonto * 100) / 100,
      },
      data: { ingresos, egresos },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error al obtener transacciones" },
      { status: 500 }
    );
  }
}
