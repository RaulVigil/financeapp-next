"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { api } from "@/lib/api";
import type { ApiResponse, Categoria, Deuda } from "@/types";
import { ArrowDownRight, ArrowUpRight, Wallet, ChevronLeft, ChevronRight, Check } from "lucide-react";
import toast from "react-hot-toast";

type Paso = "tipo" | "formulario";
type TipoOperacion = "ingreso" | "egreso" | "deuda";

export default function NuevaTransaccionPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const updateSaldo = useAuthStore((s) => s.updateSaldo);

  const [paso, setPaso] = useState<Paso>("tipo");
  const [tipoOp, setTipoOp] = useState<TipoOperacion>("egreso");
  const [loading, setLoading] = useState(false);

  // Categorías
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriasFiltradas, setCategoriasFiltradas] = useState<Categoria[]>([]);

  // Deudas
  const [deudas, setDeudas] = useState<Deuda[]>([]);

  // Form
  const [monto, setMonto] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoriaId, setCategoriaId] = useState<number | "">("");
  const [deudaId, setDeudaId] = useState<number | "">("");
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);

  // Nuevo form deuda
  const [nombreDeuda, setNombreDeuda] = useState("");
  const [tipoDeuda, setTipoDeuda] = useState<"Pagar" | "Cobrar">("Pagar");
  const [cuotaMensual, setCuotaMensual] = useState("");
  const [fechaVencimiento, setFechaVencimiento] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [catRes, deuRes] = await Promise.all([
          api.get<ApiResponse<Categoria[]>>("/categorias"),
          api.get<ApiResponse<Deuda[]>>("/deudas"),
        ]);
        setCategorias(catRes.data ?? []);
        setDeudas(deuRes.data ?? []);
      } catch {
        // silencioso
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (tipoOp === "ingreso") {
      setCategoriasFiltradas(
        categorias.filter((c) =>
          ["Salario", "Proyectos Freelance", "Otros Ingresos", "Ahorro e Inversión"].includes(c.nombre)
        )
      );
    } else if (tipoOp === "egreso") {
      setCategoriasFiltradas(
        categorias.filter(
          (c) =>
            !["Salario", "Proyectos Freelance", "Otros Ingresos", "Ahorro e Inversión"].includes(c.nombre)
        )
      );
    } else {
      setCategoriasFiltradas(
        categorias.filter((c) => c.nombre === "Pago de Deudas")
      );
    }
  }, [tipoOp, categorias]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (tipoOp === "deuda") {
        // Crear deuda
        await api.post("/deudas", {
          nombre_deuda: nombreDeuda,
          tipo_deuda: tipoDeuda,
          monto_total_inicial: Number(monto),
          cuota_mensual: tipoDeuda === "Pagar" ? Number(cuotaMensual) : 0,
          fecha_vencimiento: fechaVencimiento || null,
        });
        toast.success("¡Deuda creada!");
      } else {
        // Crear transacción
        const res = await api.post<ApiResponse & { nuevo_saldo_usuario?: number }>("/transacciones", {
          usuario_id: user?.usuario_id,
          tipo: tipoOp === "ingreso" ? "Ingreso" : "Egreso",
          monto: Number(monto),
          categoria_id: Number(categoriaId),
          descripcion: descripcion || undefined,
          deuda_id: deudaId ? Number(deudaId) : undefined,
          fecha: fecha || undefined,
          estado: "pagado",
        });

        if (res.nuevo_saldo_usuario !== undefined) {
          updateSaldo(res.nuevo_saldo_usuario);
        }
        toast.success("¡Transacción creada!");
      }

      router.push("/dashboard");
    } catch (err: unknown) {
      const error = err as { message?: string };
      toast.error(error.message || "Error al crear");
    } finally {
      setLoading(false);
    }
  };

  const tiposOps = [
    { key: "egreso" as const, label: "Gasto", icon: ArrowUpRight, color: "text-red-500", bg: "bg-red-50" },
    { key: "ingreso" as const, label: "Ingreso", icon: ArrowDownRight, color: "text-emerald-500", bg: "bg-emerald-50" },
    { key: "deuda" as const, label: "Deuda", icon: Wallet, color: "text-orange-500", bg: "bg-orange-50" },
  ];

  return (
    <div className="space-y-5">
      {/* Indicador de pasos */}
      <div className="flex items-center justify-center gap-2">
        {[1, 2].map((s) => (
          <div
            key={s}
            className={`w-2.5 h-2.5 rounded-full transition-all ${
              (s === 1 && paso === "tipo") || (s === 2 && paso === "formulario")
                ? "bg-primary w-8"
                : paso === "formulario" && s === 1
                ? "bg-primary"
                : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {paso === "tipo" && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-gray-800 text-center">
            ¿Qué quieres registrar?
          </h2>
          {tiposOps.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTipoOp(t.key);
                setPaso("formulario");
              }}
              className="w-full bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4 hover:border-primary/30 transition-all"
            >
              <div className={`w-10 h-10 rounded-lg ${t.bg} flex items-center justify-center`}>
                <t.icon className={`w-5 h-5 ${t.color}`} />
              </div>
              <span className="text-sm font-semibold text-gray-700">{t.label}</span>
              <ChevronRight className="w-4 h-4 text-gray-300 ml-auto" />
            </button>
          ))}
        </div>
      )}

      {paso === "formulario" && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <button
            type="button"
            onClick={() => setPaso("tipo")}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary"
          >
            <ChevronLeft className="w-4 h-4" /> Volver
          </button>

          <h2 className="text-lg font-bold text-gray-800">
            {tipoOp === "ingreso" ? "Nuevo Ingreso" : tipoOp === "egreso" ? "Nuevo Gasto" : "Nueva Deuda"}
          </h2>

          {/* Monto */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Monto</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                required
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all text-sm"
              />
            </div>
          </div>

          {/* Campos específicos para deuda */}
          {tipoOp === "deuda" && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nombre de la deuda</label>
                <input
                  type="text"
                  value={nombreDeuda}
                  onChange={(e) => setNombreDeuda(e.target.value)}
                  required
                  placeholder="Ej: Préstamo auto"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Tipo</label>
                <div className="flex gap-2">
                  {(["Pagar", "Cobrar"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTipoDeuda(t)}
                      className={`flex-1 py-2.5 text-sm font-semibold rounded-xl border transition-all ${
                        tipoDeuda === t
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-gray-500 border-gray-200"
                      }`}
                    >
                      {t === "Pagar" ? "Por pagar" : "Por cobrar"}
                    </button>
                  ))}
                </div>
              </div>

              {tipoDeuda === "Pagar" && (
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Cuota mensual (opcional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={cuotaMensual}
                    onChange={(e) => setCuotaMensual(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Fecha de vencimiento (opcional)
                </label>
                <input
                  type="date"
                  value={fechaVencimiento}
                  onChange={(e) => setFechaVencimiento(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all text-sm"
                />
              </div>
            </>
          )}

          {/* Campos para ingreso/egreso */}
          {tipoOp !== "deuda" && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Categoría</label>
                <select
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(Number(e.target.value) || "")}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all text-sm bg-white"
                >
                  <option value="">Seleccionar categoría</option>
                  {categoriasFiltradas.map((c) => (
                    <option key={c.categoria_id} value={c.categoria_id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Descripción (opcional)
                </label>
                <input
                  type="text"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Ej: Compra supermercado"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all text-sm"
                />
              </div>

              {/* Vincular a deuda (solo egreso) */}
              {tipoOp === "egreso" && deudas.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Vincular a deuda (opcional)
                  </label>
                  <select
                    value={deudaId}
                    onChange={(e) => setDeudaId(Number(e.target.value) || "")}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all text-sm bg-white"
                  >
                    <option value="">Sin deuda</option>
                    {deudas
                      .filter((d) => d.tipo_deuda === "Pagar" && d.estado === "Activa")
                      .map((d) => (
                        <option key={d.deuda_id} value={d.deuda_id}>
                          {d.nombre_deuda} (${d.saldo_pendiente.toFixed(2)})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Fecha</label>
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all text-sm"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
            ) : (
              <Check className="w-5 h-5" />
            )}
            {loading
              ? "Guardando..."
              : tipoOp === "deuda"
              ? "Crear Deuda"
              : "Crear Transacción"}
          </button>
        </form>
      )}
    </div>
  );
}
