<div align="center">
  <img src="public/logo-login.png" alt="FinanceApp" width="80" />
  <h1 align="center">FinanceApp</h1>
  <p align="center">
    Aplicación de finanzas personales — Controlá tus ingresos, gastos y deudas.
  </p>
</div>

<br />

## ✨ Funcionalidades

- **📊 Dashboard** — Resumen mensual con saldo actual, ingresos vs egresos y gráficas interactivas.
- **💸 Transacciones** — Registro de ingresos y egresos con categorización, estados (pendiente/pagado) y pagos de deudas.
- **📋 Movimientos** — Historial completo con filtros por tipo, mes y categoría.
- **💰 Deudas** — Gestión de deudas a pagar y cobrar, con barra de progreso y cuotas mensuales.
- **📈 Gráficas** — Gasto por categoría (dona) y flujo de caja a 6 meses (barras).
- **🔐 Autenticación** — Login y registro con JWT, contraseñas hasheadas con bcrypt.
- **📱 Mobile-first** — Diseño responsive con navegación inferior tipo app.

<br />

## 🛠️ Stack

| Frontend | Backend | Base de datos |
|---|---|---|
| Next.js 16 | API Routes (App Router) | MySQL |
| React 19 | Prisma ORM | |
| TypeScript 5 | JWT (jose) | |
| Tailwind CSS 4 | bcryptjs | |
| Recharts 3 | Zustand (estado) | |
| Lucide React | react-hot-toast | |

<br />

## 🚀 Empezar

### 1. Clonar el repositorio

```bash
git clone https://github.com/RaulVigil/financeapp-next.git
cd financeapp-next
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Copiá el archivo de ejemplo y completá los valores:

```bash
cp .env.example .env
```

Editar `.env`:

```env
DATABASE_URL="mysql://usuario:contraseña@localhost:3306/finance_db"
JWT_SECRET_KEY="tu-clave-secreta"
```

### 4. Sincronizar base de datos

```bash
npx prisma db push
```

> **Nota:** Las categorías deben poblarse manualmente en la base de datos o mediante un seed.

### 5. Iniciar dev server

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) 🚀

<br />

## 📁 Estructura del proyecto

```
src/
├── app/
│   ├── (auth)/               # Rutas protegidas (requieren login)
│   │   ├── dashboard/        # Panel principal
│   │   ├── movimientos/      # Historial de transacciones
│   │   ├── deudas/           # Gestión de deudas
│   │   ├── perfil/           # Perfil de usuario
│   │   └── transacciones/    # Nueva transacción
│   ├── api/                  # API Routes
│   │   ├── auth/             # login + register
│   │   ├── categorias/       # CRUD categorías
│   │   ├── transacciones/    # CRUD transacciones + gráficas
│   │   └── deudas/           # CRUD deudas + detalle
│   └── registro/             # Página de registro
├── components/               # Componentes reutilizables
├── lib/                      # Utilitarios (db, auth, jwt, api)
├── store/                    # Estado global (Zustand)
└── types/                    # Interfaces TypeScript
```

<br />

## 🗄️ Modelo de datos

- **usuarios** — Usuarios con saldo, roles y verificación.
- **categorias** — Categorías de transacciones.
- **transacciones** — Ingresos/Egresos con estados: pendiente, pagado, cancelado, programado.
- **deudas** — Deudas a pagar o cobrar con cuotas y saldo pendiente.

<br />

## 📦 Despliegue

La app está lista para desplegar en [Vercel](https://vercel.com/).

```bash
npm run build
```
