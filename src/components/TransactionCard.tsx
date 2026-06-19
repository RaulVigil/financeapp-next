"use client";

import type { Transaccion } from "@/types";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import toast from "react-hot-toast";
import { ArrowDownRight, ArrowUpRight, CheckCircle, Clock } from "lucide-react";

interface TransactionCardProps {
  tx: Transaccion;
  onPaid?: () => void;
}

export default function TransactionCard({ tx, onPaid }: TransactionCardProps) {
  const updateSaldo = useAuthStore((s) => s.updateSaldo);

  const handlePagar = async () => {
    try {
      const res = await api.post<{ nuevo_saldo_usuario: number }>(
        `/transacciones/${tx.transaccion_id}/pagar`
      );
      updateSaldo(res.nuevo_saldo_usuario);
      toast.success("¡Transacción pagada!");
      onPaid?.();
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || "Error al pagar");
    }
  };

  const isIngreso = tx.tipo === "Ingreso";
  const isPagado = tx.estado === "pagado";

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between gap-3">
      {/* Icono + Info */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
            isIngreso
              ? "bg-emerald-50 text-emerald-500"
              : "bg-red-50 text-red-500"
          }`}
        >
          {isIngreso ? (
            <ArrowDownRight className="w-5 h-5" />
          ) : (
            <ArrowUpRight className="w-5 h-5" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate">
            {tx.descripcion || tx.categoria || (isIngreso ? "Ingreso" : "Egreso")}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-gray-400">{tx.fecha}</span>
            {isPagado ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                <CheckCircle className="w-3 h-3" />
                Pagado
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
                <Clock className="w-3 h-3" />
                Pendiente
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Monto + Acción */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span
          className={`text-sm font-bold ${
            isIngreso ? "text-emerald-600" : "text-red-500"
          }`}
        >
          {isIngreso ? "+" : "-"}${tx.monto.toFixed(2)}
        </span>

        {!isPagado && tx.tipo === "Egreso" && (
          <button
            onClick={handlePagar}
            className="text-xs font-semibold text-white bg-primary hover:bg-primary-hover px-3 py-1.5 rounded-lg transition-all"
          >
            Pagar
          </button>
        )}
      </div>
    </div>
  );
}
