import { prisma } from "@/lib/db";
import { createJWT } from "@/lib/jwt";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { nombre, email, password } = await request.json();

    if (!nombre || nombre.length < 3) {
      return NextResponse.json(
        { status: 400, errors: { nombre: "Mínimo 3 caracteres" } },
        { status: 400 }
      );
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { status: 400, errors: { email: "Email inválido" } },
        { status: 400 }
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json(
        { status: 400, errors: { password: "Mínimo 6 caracteres" } },
        { status: 400 }
      );
    }

    // Verificar email único
    const existing = await prisma.usuarios.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { status: 400, errors: { email: "El email ya está registrado" } },
        { status: 400 }
      );
    }

    // Límite: 1 registro por email al día
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const alreadyRegistered = await prisma.usuarios.count({
      where: {
        email,
        fecha_creacion: { gte: today, lt: tomorrow },
      },
    });

    if (alreadyRegistered > 0) {
      return NextResponse.json(
        {
          status: 429,
          message: "Solo se permite registrar un usuario por día con este correo.",
        },
        { status: 429 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.usuarios.create({
      data: {
        nombre,
        email,
        contrasena: hashedPassword,
        saldo_actual: 0,
        tipo_usuario: "Usuario",
        estado: "Activo",
        esta_verificado: true,
      },
    });

    const payload = {
      usuario_id: user.usuario_id,
      email: user.email,
      nombre: user.nombre,
      tipo_usuario: user.tipo_usuario,
      saldo_actual: Number(user.saldo_actual),
    };

    const token = await createJWT(payload);

    return NextResponse.json(
      {
        status: 201,
        message: "Usuario creado y autenticado correctamente",
        data: {
          usuario_id: user.usuario_id,
          nombre: user.nombre,
          email: user.email,
          tipo_usuario: user.tipo_usuario,
          saldo_actual: Number(user.saldo_actual),
          token,
        },
      },
      { status: 201 }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { status: 500, message: "Error al crear el usuario" },
      { status: 500 }
    );
  }
}
