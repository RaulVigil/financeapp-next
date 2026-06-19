import { prisma } from "@/lib/db";
import { createJWT } from "@/lib/jwt";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { status: 400, error: "Email y contraseña son requeridos" },
        { status: 400 }
      );
    }

    const user = await prisma.usuarios.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.contrasena))) {
      return NextResponse.json(
        { status: 401, message: "Correo o contraseña incorrectos." },
        { status: 401 }
      );
    }

    if (!user.esta_verificado) {
      return NextResponse.json(
        { status: 403, message: "Cuenta no verificada." },
        { status: 403 }
      );
    }

    if (user.estado !== "Activo") {
      return NextResponse.json(
        { status: 403, message: "Cuenta inactiva." },
        { status: 403 }
      );
    }

    const payload = {
      usuario_id: user.usuario_id,
      email: user.email,
      nombre: user.nombre,
      tipo_usuario: user.tipo_usuario,
      saldo_actual: Number(user.saldo_actual),
    };

    const token = await createJWT(payload);

    return NextResponse.json({
      status: 200,
      message: "Login successful",
      data: {
        usuario_id: user.usuario_id,
        nombre: user.nombre,
        email: user.email,
        tipo_usuario: user.tipo_usuario,
        saldo_actual: Number(user.saldo_actual),
        token,
      },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
