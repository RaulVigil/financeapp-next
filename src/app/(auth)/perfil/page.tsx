"use client";

import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import { User, LogOut, Shield } from "lucide-react";
import toast from "react-hot-toast";

export default function PerfilPage() {
  const { user, logout, saldoActual } = useAuthStore((s) => ({
    user: s.user,
    logout: s.logout,
    saldoActual: s.user?.saldo_actual ?? 0,
  }));
  const router = useRouter();

  const handleLogout = () => {
    logout();
    toast.success("Sesión cerrada");
    router.push("/");
  };

  const initials = user?.nombre
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "??";

  return (
    <div className="space-y-5">
      {/* Header perfil */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
        <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mx-auto mb-3">
          <span className="text-2xl font-bold text-white">{initials}</span>
        </div>
        <h2 className="text-lg font-bold text-gray-800">{user?.nombre}</h2>
        <p className="text-sm text-gray-400">{user?.email}</p>

        <div className="mt-4 inline-flex items-center gap-1.5 bg-primary/5 rounded-full px-4 py-2">
          <span className="text-xs text-gray-500">Saldo disponible</span>
          <span className="text-lg font-bold text-primary">${saldoActual.toFixed(2)}</span>
        </div>
      </div>

      {/* Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-50">
        <div className="flex items-center gap-3 p-4">
          <Shield className="w-5 h-5 text-gray-400" />
          <div>
            <p className="text-sm font-medium text-gray-700">Tipo de cuenta</p>
            <p className="text-xs text-gray-400">{user?.tipo_usuario}</p>
          </div>
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-500 rounded-xl font-semibold hover:bg-red-100 transition-all"
      >
        <LogOut className="w-5 h-5" />
        Cerrar sesión
      </button>
    </div>
  );
}
