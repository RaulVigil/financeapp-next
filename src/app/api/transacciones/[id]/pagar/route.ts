import { prisma } from "@/lib/db";
import { getUserFromHeaders, unauthorizedResponse } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromHeaders(request);
  if (!user) return unauthorizedResponse();

  const { id } = await params;
  const transaccionId = parseInt(id);

  try {
    const result = await prisma.$transaction(async (tx: any) => {
      const transaccion = await tx.transacciones.findUnique({
        where: { transaccion_id: transaccionId },
      });

      if (!transaccion) throw new Error("Transacción no encontrada");
      if (transaccion.estado !== "pendiente") {
        throw new Error("Solo se pueden pagar transacciones en estado pendiente");
      }

      const usuario = await tx.usuarios.findUnique({
        where: { usuario_id: transaccion.usuario_id },
      });
      if (!usuario) throw new Error("Usuario no encontrado");

      const saldoActual = Number(usuario.saldo_actual);
      const monto = Number(transaccion.monto);
      const nuevoSaldo =
        transaccion.tipo === "Ingreso" ? saldoActual + monto : saldoActual - monto;

      // Actualizar transacción
      await tx.transacciones.update({
        where: { transaccion_id: transaccionId },
        data: { estado: "pagado", saldo_despues: nuevoSaldo },
      });

      // Actualizar saldo usuario
      await tx.usuarios.update({
        where: { usuario_id: usuario.usuario_id },
        data: { saldo_actual: nuevoSaldo },
      });

      // Si es pago de deuda
      if (transaccion.tipo === "Egreso" && transaccion.deuda_id) {
        const deuda = await tx.deudas.findUnique({
          where: { deuda_id: transaccion.deuda_id },
        });

        if (deuda) {
          const nuevoSaldoDeuda = Math.max(0, Number(deuda.saldo_pendiente) - monto);
          const estadoDeuda = nuevoSaldoDeuda === 0 ? "Pagada" : "Activa";

          await tx.deudas.update({
            where: { deuda_id: deuda.deuda_id },
            data: { saldo_pendiente: nuevoSaldoDeuda, estado: estadoDeuda },
          });
        }
      }

      return nuevoSaldo;
    });

    return NextResponse.json({
      status: 200,
      message: "Transacción pagada correctamente",
      nuevo_saldo_usuario: result,
    });
  } catch (e) {
    console.error(e);
    const message = e instanceof Error ? e.message : "Error al pagar la transacción";
    const status = message.includes("no encontrada") ? 404 : message.includes("pendiente") ? 400 : 500;
    return NextResponse.json({ status, message }, { status });
  }
}
