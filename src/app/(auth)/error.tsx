"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-app-gradient flex flex-col items-center justify-center px-4 text-center">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 max-w-sm w-full">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">⚠️</span>
        </div>
        <h2 className="text-lg font-bold text-gray-800 mb-2">Algo salió mal</h2>
        <p className="text-sm text-gray-500 mb-6">
          Ocurrió un error inesperado. Intentá de nuevo.
        </p>
        <button
          onClick={reset}
          className="w-full py-2.5 bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover transition-all"
        >
          Reintentar
        </button>
      </div>
    </div>
  );
}
