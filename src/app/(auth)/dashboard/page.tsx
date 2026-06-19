"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { api } from "@/lib/api";
import type { ApiResponse, TotalesMes, DatosGraficas, Transaccion } from "@/types";
import SummaryCard from "@/components/SummaryCard";
import {
  TrendingDown,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  ChevronRight,
} from "lucide-react";

const DashboardCharts = dynamic(() => import("@/components/DashboardCharts"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center py-10">
      <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
    </div>
  ),
});

interface DeudasResumen {
  totales: { cobrar: number; pagar: number };
}

export default function DashboardPage() {
  const router = useRouter();
  const saldoActual = useAuthStore((s) => s.user?.saldo_actual ?? 0);
  const nombre = useAuthStore((s) => s.user?.nombre ?? "");

  const [totales, setTotales] = useState<TotalesMes | null>(null);
  const [graficas, setGraficas] = useState<DatosGraficas | null>(null);
  const [todasTx, setTodasTx] = useState<Transaccion[]>([]);
  const [deudas, setDeudas] = useState<DeudasResumen | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filtroTx, setFiltroTx] = useState<"todos" | "ingresos" | "egresos">("todos");

  useEffect(() => {
    async function load() {
      try {
        const [mesData, grafData, deudasData] = await Promise.all([
          api.get<ApiResponse & { totales: TotalesMes; saldo_actual: number; data: { ingresos: Transaccion[]; egresos: Transaccion[] } }>(
            "/transacciones/mes-actual"
          ),
          api.get<ApiResponse<DatosGraficas>>("/transacciones/graficas"),
          api.get<ApiResponse<DeudasResumen>>("/deudas/detalle").catch(() => null),
        ]);

        setTotales(mesData.totales ?? null);

        // Todos los movimientos del mes (mezclados, por fecha)
        const todos = [
          ...(mesData.data?.ingresos ?? []),
          ...(mesData.data?.egresos ?? []),
        ].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
        setTodasTx(todos);

        setGraficas(grafData.data ?? null);
        if (deudasData) setDeudas(deudasData.data ?? null);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
      </div>
    );
  }

  const tieneDeudas = (deudas?.totales?.cobrar ?? 0) > 0 || (deudas?.totales?.pagar ?? 0) > 0;

  return (
    <div className="space-y-4">
      {/* ── Saldo actual ── */}
      <div className="bg-primary rounded-2xl p-5 text-white shadow-lg shadow-primary/20">
        <p className="text-sm text-white/70 font-medium">
          {nombre ? `Hola, ${nombre.split(" ")[0]}` : "Saldo disponible"}
        </p>
        <h2 className="text-3xl font-bold mt-1">${saldoActual.toFixed(2)}</h2>
      </div>

      {/* ── Resumen del mes ── */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          title="Ingresos del mes"
          amount={totales?.ingresos_mes ?? 0}
          icon={TrendingDown}
          color="#10b981"
          bg="#ecfdf5"
        />
        <SummaryCard
          title="Egresos del mes"
          amount={-(totales?.egresos_mes ?? 0)}
          icon={TrendingUp}
          color="#ef4444"
          bg="#fef2f2"
        />
      </div>

      {/* ── Deudas (solo si hay) ── */}
      {tieneDeudas && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <Wallet className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold text-gray-700">Deudas</h3>
          </div>
          <div className="flex gap-3">
            {(deudas?.totales?.pagar ?? 0) > 0 && (
              <div className="flex-1 bg-red-50 rounded-xl p-3">
                <p className="text-[10px] text-red-500 font-semibold uppercase tracking-wider">Por pagar</p>
                <p className="text-base font-bold text-red-600 mt-0.5">
                  ${deudas!.totales.pagar.toFixed(2)}
                </p>
              </div>
            )}
            {(deudas?.totales?.cobrar ?? 0) > 0 && (
              <div className="flex-1 bg-emerald-50 rounded-xl p-3">
                <p className="text-[10px] text-emerald-500 font-semibold uppercase tracking-wider">Por cobrar</p>
                <p className="text-base font-bold text-emerald-600 mt-0.5">
                  ${deudas!.totales.cobrar.toFixed(2)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Últimos movimientos del mes ── */}
      {todasTx.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-gray-700">Movimientos del mes</h3>
            <button
              onClick={() => router.push("/movimientos")}
              className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              Ver todos
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Filter tabs — stacked cards */}
          <div className="flex gap-2 mb-4">
            {(["todos", "ingresos", "egresos"] as const).map((key) => {
              const active = filtroTx === key;
              const label = key === "todos" ? "Todos" : key === "ingresos" ? "Ingresos" : "Egresos";
              return (
                <button
                  key={key}
                  onClick={() => setFiltroTx(key)}
                  className={`relative flex-1 rounded-2xl px-2 py-2 text-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                    ${
                      active
                        ? "bg-white shadow-md shadow-primary/8 scale-[1.03] -translate-y-0.5 border-2 border-primary"
                        : "bg-gray-50 border-2 border-transparent hover:bg-gray-100 hover:scale-[1.01]"
                    }`}
                >
                  {active && (
                    <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-primary animate-pulse-ring" />
                  )}
                  <span
                    className={`text-xs font-bold transition-colors duration-300 ${
                      active ? "text-primary" : "text-gray-400"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-gray-50/80">
            {todasTx
              .filter((tx) => filtroTx === "todos" || (filtroTx === "ingresos" ? tx.tipo === "Ingreso" : tx.tipo === "Egreso"))
              .slice(0, filtroTx === "todos" ? 3 : 4)
              .map((tx, i) => (
              <div
                key={tx.transaccion_id}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 animate-fade-in-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      tx.tipo === "Ingreso"
                        ? "bg-emerald-50 text-emerald-500"
                        : "bg-red-50 text-red-500"
                    }`}
                  >
                    {tx.tipo === "Ingreso" ? (
                      <ArrowDownRight className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {tx.descripcion || tx.categoria || (tx.tipo === "Ingreso" ? "Ingreso" : "Egreso")}
                    </p>
                    <p className="text-xs text-gray-400">{tx.categoria}</p>
                  </div>
                </div>
                <span
                  className={`text-sm font-bold flex-shrink-0 ml-2 ${
                    tx.tipo === "Ingreso" ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {tx.tipo === "Ingreso" ? "+" : "-"}${tx.monto.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Gráficas ── */}
      {error ? (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
          <p className="text-gray-400 text-sm">No se pudieron cargar las gráficas</p>
        </div>
      ) : graficas ? (
        <DashboardCharts data={graficas} />
      ) : null}
    </div>
  );
}
