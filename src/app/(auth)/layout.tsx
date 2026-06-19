"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore, useHydrated } from "@/store/useAuthStore";
import BottomNav from "@/components/BottomNav";
import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hydrated = useHydrated();

  useEffect(() => {
    if (hydrated && !isAuthenticated()) {
      router.push("/");
    }
  }, [hydrated, isAuthenticated, router]);

  // Esperar a que Zustand termine de hidratarse
  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-gradient">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
      </div>
    );
  }

  // Redirigir si no está autenticado
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-gradient">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin-slow" />
      </div>
    );
  }

  const getTitle = () => {
    if (pathname === "/dashboard") return "Inicio";
    if (pathname === "/movimientos") return "Movimientos";
    if (pathname === "/deudas") return "Deudas";
    if (pathname === "/perfil") return "Perfil";
    if (pathname?.startsWith("/transacciones")) return "Nueva Transacción";
    return "FinanceApp";
  };

  return (
    <div className="min-h-screen bg-app-gradient pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src="/logo-login.png"
              alt="Logo"
              width={28}
              height={28}
              className="w-7 h-7"
            />
            <h1 className="text-lg font-bold text-primary">{getTitle()}</h1>
          </div>
          <div className="flex items-center gap-2 bg-primary/5 rounded-full px-3 py-1.5">
            <span className="text-xs text-primary font-semibold">
              ${user.saldo_actual.toFixed(2)}
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto px-4 py-4">{children}</main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
