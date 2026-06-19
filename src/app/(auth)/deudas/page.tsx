"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import type { ApiResponse, Deuda } from "@/types";
import DeudaCard from "@/components/DeudaCard";
import { Wallet, TrendingUp } from "lucide-react";

interface DeudasResponse {
  totales: { cobrar: number; pagar: number };
  data: { cobrar: Deuda[]; pagar: Deuda[] };
}

export default function DeudasPage() {
  const [deudas, setDeudas] = useState<DeudasResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<DeudasResponse>>("/deudas/detalle");
      setDeudas(res.data ?? null);
    } catch {
      // silencioso
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Totales */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Por cobrar</p>
            <p className="text-lg font-bold text-emerald-600">
              ${(deudas?.totales?.cobrar ?? 0).toFixed(2)}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-500">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Por pagar</p>
            <p className="text-lg font-bold text-orange-600">
              ${(deudas?.totales?.pagar ?? 0).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Deudas por pagar */}
      {deudas?.data?.pagar && deudas.data.pagar.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wide">
            Por pagar
          </h3>
          <div className="space-y-2">
            {deudas.data.pagar.map((d) => (
              <DeudaCard key={d.deuda_id} deuda={d} />
            ))}
          </div>
        </div>
      )}

      {/* Deudas por cobrar */}
      {deudas?.data?.cobrar && deudas.data.cobrar.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-500 mb-2 uppercase tracking-wide">
            Por cobrar
          </h3>
          <div className="space-y-2">
            {deudas.data.cobrar.map((d) => (
              <DeudaCard key={d.deuda_id} deuda={d} />
            ))}
          </div>
        </div>
      )}

      {(!deudas?.data?.pagar?.length && !deudas?.data?.cobrar?.length) && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-sm">No tienes deudas registradas</p>
        </div>
      )}
    </div>
  );
}
