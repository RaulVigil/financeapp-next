"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { api } from "@/lib/api";
import type { ApiResponse, Transaccion } from "@/types";
import TransactionCard from "@/components/TransactionCard";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export default function MovimientosPage() {
  const [tipo, setTipo] = useState<"todos" | "ingresos" | "egresos">("todos");
  const [ingresos, setIngresos] = useState<Transaccion[]>([]);
  const [egresos, setEgresos] = useState<Transaccion[]>([]);
  const [loading, setLoading] = useState(true);
  const [mesActivo, setMesActivo] = useState<string>("todos");
  const [categoriaActiva, setCategoriaActiva] = useState<string>("todos");
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<{ ingresos: Transaccion[]; egresos: Transaccion[] }>>("/transacciones");
      setIngresos(res.data?.ingresos ?? []);
      setEgresos(res.data?.egresos ?? []);
    } catch {
      // silencioso
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const todas = useMemo(
    () => [...ingresos, ...egresos].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()),
    [ingresos, egresos]
  );

  // Meses con datos reales
  const mesesDisponibles = useMemo(() => {
    const map = new Map<string, { ingresos: number; egresos: number }>();
    todas.forEach((t) => {
      const d = new Date(t.fecha + "T00:00:00");
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!map.has(key)) map.set(key, { ingresos: 0, egresos: 0 });
      const entry = map.get(key)!;
      if (t.tipo === "Ingreso") entry.ingresos += t.monto;
      else entry.egresos += t.monto;
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, totals]) => ({ key, ...totals }));
  }, [todas]);

  const categoriasUnicas = useMemo(() => {
    const set = new Set<string>();
    todas.forEach((t) => { if (t.categoria) set.add(t.categoria); });
    return Array.from(set).sort();
  }, [todas]);

  const data = useMemo(() => {
    let filtered = tipo === "ingresos" ? ingresos : tipo === "egresos" ? egresos : todas;

    if (mesActivo !== "todos") {
      const [y, m] = mesActivo.split("-");
      filtered = filtered.filter((t) => {
        const d = new Date(t.fecha + "T00:00:00");
        return d.getFullYear() === Number(y) && d.getMonth() + 1 === Number(m);
      });
    }

    if (categoriaActiva !== "todos") {
      filtered = filtered.filter((t) => t.categoria === categoriaActiva);
    }

    return filtered;
  }, [tipo, ingresos, egresos, todas, mesActivo, categoriaActiva]);

  const filtrosActivos = mesActivo !== "todos" || categoriaActiva !== "todos";

  return (
    <div className="space-y-4">
      {/* ── Tipo tabs ── */}
      <div className="flex gap-2">
        {(["todos", "ingresos", "egresos"] as const).map((key) => {
          const active = tipo === key;
          const label = key === "todos" ? "Todos" : key === "ingresos" ? "Ingresos" : "Egresos";
          return (
            <button
              key={key}
              onClick={() => setTipo(key)}
              className={`relative flex-1 rounded-2xl px-2 py-2 text-center transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                ${active ? "bg-white shadow-md shadow-primary/8 scale-[1.03] -translate-y-0.5 border-2 border-primary"
                       : "bg-gray-50 border-2 border-transparent hover:bg-gray-100 hover:scale-[1.01]"}`}
            >
              {active && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary animate-pulse-ring" />}
              <span className={`text-xs font-bold transition-colors duration-300 ${active ? "text-primary" : "text-gray-400"}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Meses ── */}
      <div className="flex items-center gap-2">
        <div className="flex-1 flex gap-1.5 overflow-x-auto scrollbar-hide pb-1">
          <button
            onClick={() => setMesActivo("todos")}
            className={`flex-shrink-0 px-3 py-1.5 text-[11px] font-semibold rounded-full transition-all duration-200 ${
              mesActivo === "todos" ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200 hover:border-gray-300"
            }`}
          >
            Todo
          </button>
          {mesesDisponibles.map(({ key, ingresos, egresos }) => {
            const [y, mn] = key.split("-");
            const label = `${MESES[Number(mn) - 1]} ${y.slice(2)}`;
            const total = ingresos + egresos;
            return (
              <button
                key={key}
                onClick={() => setMesActivo(key)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-full transition-all duration-200 ${
                  mesActivo === key ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200 hover:border-gray-300"
                }`}
              >
                {label}
                <span className={`text-[9px] font-medium ${mesActivo === key ? "text-white/70" : "text-gray-400"}`}>
                  ${total.toFixed(0)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Categoría */}
        <button
          onClick={() => setFiltrosAbiertos(!filtrosAbiertos)}
          className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold rounded-full transition-all duration-200 ${
            categoriaActiva !== "todos" ? "bg-primary text-white" : "bg-white text-gray-500 border border-gray-200 hover:border-gray-300"
          }`}
        >
          <SlidersHorizontal className="w-3 h-3" />
          {categoriaActiva !== "todos" ? categoriaActiva.split(" ")[0] : "Cat."}
          <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${filtrosAbiertos ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* ── Panel categorías ── */}
      {filtrosAbiertos && (
        <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 animate-fade-in-up">
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => { setCategoriaActiva("todos"); setFiltrosAbiertos(false); }}
              className={`px-3 py-1.5 text-[11px] font-semibold rounded-full transition-all ${
                categoriaActiva === "todos" ? "bg-primary text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              Todas
            </button>
            {categoriasUnicas.map((cat) => (
              <button
                key={cat}
                onClick={() => { setCategoriaActiva(cat); setFiltrosAbiertos(false); }}
                className={`px-3 py-1.5 text-[11px] font-semibold rounded-full transition-all ${
                  categoriaActiva === cat ? "bg-primary text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Info + limpiar ── */}
      {filtrosActivos && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{data.length} resultados</span>
          <button
            onClick={() => { setMesActivo("todos"); setCategoriaActiva("todos"); }}
            className="flex items-center gap-1 text-[10px] font-semibold text-primary hover:underline"
          >
            <X className="w-3 h-3" /> Limpiar filtros
          </button>
        </div>
      )}

      {/* ── Lista ── */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm">
            {filtrosActivos ? "Sin resultados con estos filtros" : "No hay movimientos aún"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {data.map((tx) => (
            <TransactionCard key={tx.transaccion_id} tx={tx} onPaid={load} />
          ))}
        </div>
      )}
    </div>
  );
}
