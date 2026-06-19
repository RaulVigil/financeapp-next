"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { api } from "@/lib/api";
import type { ApiResponse, AuthUser } from "@/types";
import Image from "next/image";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post<ApiResponse<AuthUser & { token: string }>>(
        "/auth/login",
        { email, password }
      );
      setAuth(res.data!, res.data!.token!);
      toast.success("¡Bienvenido de vuelta! 👋");
      router.push("/dashboard");
    } catch (err: unknown) {
      const errorRes = err as ApiResponse;
      setError(errorRes.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* ── Brand Header ── */}
      <div className="bg-primary pt-12 pb-12 px-6 flex flex-col items-center rounded-b-[2.5rem]">
        <div className="w-16 h-16 bg-white/10 backdrop-blur rounded-2xl flex items-center justify-center mb-4 ring-1 ring-white/20">
          <Image
            src="/logo-login.png"
            alt="FinanceApp"
            width={40}
            height={40}
            priority
          />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          FinanceApp
        </h1>
        <p className="text-white/60 text-sm mt-1.5">
          Tus finanzas, bajo control
        </p>
      </div>

      {/* ── Form Section ── */}
      <div className="px-6 -mt-7 mb-auto">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Error */}
          {error && (
            <div className="flex items-center gap-2.5 px-4 py-3 bg-red-50 rounded-2xl text-sm text-red-600 animate-fade-in">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Email */}
          <div className="bg-gray-50 rounded-2xl px-4 py-1 border border-gray-100 focus-within:border-primary/40 focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/5 transition-all duration-200">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider pt-3 pb-0.5">
              Correo electrónico
            </label>
            <div className="flex items-center gap-3 pb-3">
              <Mail className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="correo@ejemplo.com"
                required
                autoComplete="email"
                inputMode="email"
                className="w-full bg-transparent text-base text-gray-800 placeholder:text-gray-300 outline-none py-0.5"
              />
            </div>
          </div>

          {/* Password */}
          <div className="bg-gray-50 rounded-2xl px-4 py-1 border border-gray-100 focus-within:border-primary/40 focus-within:bg-white focus-within:ring-4 focus-within:ring-primary/5 transition-all duration-200">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider pt-3 pb-0.5">
              Contraseña
            </label>
            <div className="flex items-center gap-3 pb-3">
              <Lock className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className="w-full bg-transparent text-base text-gray-800 placeholder:text-gray-300 outline-none py-0.5"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] bg-primary text-white rounded-2xl font-semibold text-base
              hover:bg-primary-hover active:scale-[0.98] transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
              flex items-center justify-center gap-2 mt-1"
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Ingresando...</>
            ) : (
              <><ArrowRight className="w-5 h-5" /> Iniciar Sesión</>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6 pb-8">
          ¿No tenés cuenta?{" "}
          <a
            href="/registro"
            className="font-semibold text-primary hover:underline underline-offset-2"
          >
            Crear una gratis
          </a>
        </p>
      </div>
    </div>
  );
}
