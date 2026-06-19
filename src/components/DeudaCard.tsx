"use client";

import type { Deuda } from "@/types";
import { useState } from "react";
import { ChevronDown, ChevronUp, Wallet, TrendingUp } from "lucide-react";

interface DeudaCardProps {
  deuda: Deuda;
}

export default function DeudaCard({ deuda }: DeudaCardProps) {
  const [expanded, setExpanded] = useState(false);
  const esCobrar = deuda.tipo_deuda === "Cobrar";
  const porcentaje =
    deuda.monto_total_inicial > 0
      ? ((deuda.monto_total_inicial - deuda.saldo_pendiente) / deuda.monto_total_inicial) * 100
      : 0;
  const isPagada = deuda.estado === "Pagada";

  // Calcular meses restantes
  const mesesRestantes =
    deuda.cuota_mensual > 0 && deuda.saldo_pendiente > 0
      ? Math.ceil(deuda.saldo_pendiente / deuda.cuota_mensual)
      : null;

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-all ${
        isPagada ? "opacity-60" : ""
      }`}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
              esCobrar ? "bg-emerald-50 text-emerald-500" : "bg-orange-50 text-orange-500"
            }`}
          >
            {esCobrar ? (
              <TrendingUp className="w-5 h-5" />
            ) : (
              <Wallet className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">
              {deuda.nombre_deuda}
            </p>
            <p className="text-xs text-gray-400">
              {esCobrar ? "Por cobrar" : "Por pagar"} ·{" "}
              {isPagada ? "Pagada" : "Activa"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span
            className={`text-sm font-bold ${
              esCobrar ? "text-emerald-600" : "text-orange-600"
            }`}
          >
            ${deuda.saldo_pendiente.toFixed(2)}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </div>
      </button>

      {/* Barra de progreso */}
      <div className="px-4 pb-3">
        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              esCobrar
                ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
                : "bg-gradient-to-r from-orange-400 to-red-400"
            } ${!isPagada ? "animate-glow" : ""}`}
            style={{ width: `${porcentaje}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-gray-400">
            ${(deuda.monto_total_inicial - deuda.saldo_pendiente).toFixed(2)} pagado
          </span>
          <span className="text-[10px] text-gray-400">
            ${deuda.monto_total_inicial.toFixed(2)} total
          </span>
        </div>
      </div>

      {/* Detalle expandido */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-gray-50 pt-3 space-y-2">
          {deuda.cuota_mensual > 0 && (
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Cuota mensual</span>
              <span className="font-semibold text-gray-700">
                ${deuda.cuota_mensual.toFixed(2)}
              </span>
            </div>
          )}
          {mesesRestantes !== null && (
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Meses restantes</span>
              <span className="font-semibold text-gray-700">
                {mesesRestantes} {mesesRestantes === 1 ? "mes" : "meses"}
              </span>
            </div>
          )}
          {deuda.fecha_vencimiento && (
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">Vencimiento</span>
              <span className="font-semibold text-gray-700">
                {deuda.fecha_vencimiento}
              </span>
            </div>
          )}
          {deuda.transacciones && deuda.transacciones.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-gray-500 mb-2">Historial de pagos</p>
              <div className="space-y-1.5">
                {deuda.transacciones.slice(0, 5).map((t) => (
                  <div key={t.transaccion_id} className="flex justify-between text-xs">
                    <span className="text-gray-400">{t.fecha}</span>
                    <span className={`font-semibold ${t.tipo === "Ingreso" ? "text-emerald-600" : "text-red-500"}`}>
                      {t.tipo === "Ingreso" ? "+" : "-"}${t.monto.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
