"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, ArrowLeftRight, PlusCircle, Wallet, User } from "lucide-react";

const tabs = [
  { href: "/dashboard", icon: Home, label: "Inicio" },
  { href: "/movimientos", icon: ArrowLeftRight, label: "Movs" },
  { href: "/transacciones/nueva", icon: PlusCircle, label: "", isCenter: true },
  { href: "/deudas", icon: Wallet, label: "Deudas" },
  { href: "/perfil", icon: User, label: "Perfil" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100">
      <div className="max-w-lg mx-auto flex items-center justify-around h-16 px-2 relative">
        {tabs.map((tab) => {
          const isActive =
            tab.isCenter
              ? pathname?.startsWith("/transacciones")
              : pathname === tab.href;

          if (tab.isCenter) {
            return (
              <button
                key={tab.href}
                onClick={() => router.push(tab.href)}
                className="relative -mt-6 flex flex-col items-center"
              >
                <div className="w-14 h-14 rounded-full bg-cta-gradient flex items-center justify-center shadow-lg shadow-orange-200 hover:scale-105 transition-transform">
                  <tab.icon className="w-7 h-7 text-white" />
                </div>
              </button>
            );
          }

          return (
            <button
              key={tab.href}
              onClick={() => router.push(tab.href)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                isActive
                  ? "text-primary bg-primary-light"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
