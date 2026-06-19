// ── Usuario autenticado (payload JWT) ──
export interface AuthUser {
  usuario_id: number;
  email: string;
  nombre: string;
  tipo_usuario: "Admin" | "Usuario";
  saldo_actual: number;
}

// ── Usuario completo ──
export interface Usuario {
  usuario_id: number;
  nombre: string;
  email: string;
  contrasena: string;
  saldo_actual: number;
  tipo_usuario: "Admin" | "Usuario";
  estado: "Activo" | "Inactivo" | "Bloqueado";
  esta_verificado: boolean;
  token_verificacion: string | null;
  fecha_verificacion: string | null;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

// ── Transacción ──
export interface Transaccion {
  transaccion_id: number;
  usuario_id: number;
  fecha: string;
  tipo: "Ingreso" | "Egreso";
  monto: number;
  estado: "pendiente" | "pagado" | "cancelado" | "programado";
  saldo_despues: number | null;
  descripcion: string | null;
  categoria_id: number;
  deuda_id: number | null;
  presupuesto_estimado: number | null;
  categoria?: string;
}

// ── Deuda ──
export interface Deuda {
  deuda_id: number;
  usuario_id: number;
  nombre_deuda: string;
  tipo_deuda: "Pagar" | "Cobrar";
  monto_total_inicial: number;
  cuota_mensual: number;
  saldo_pendiente: number;
  fecha_inicio: string;
  fecha_vencimiento: string | null;
  estado: "Activa" | "Pagada";
  transacciones?: Transaccion[];
}

// ── Categoría ──
export interface Categoria {
  categoria_id: number;
  nombre: string;
}

// ── Totales ──
export interface TotalesMes {
  ingresos_mes: number;
  egresos_mes: number;
}

// ── Datos para gráficas ──
export interface GastoCategoria {
  nombre: string;
  valor: number;
}

export interface FlujoCajaMes {
  name: string;
  ingresos: number;
  egresos: number;
}

export interface DatosGraficas {
  gastosCategoria: GastoCategoria[];
  flujoCaja: FlujoCajaMes[];
}

// ── API Response genérica ──
export interface ApiResponse<T = unknown> {
  status: number;
  message?: string;
  error?: string;
  data?: T;
  errors?: Record<string, string>;
  [key: string]: unknown;
}
