import { SignJWT, jwtVerify } from "jose";
import type { AuthUser } from "@/types";

const getSecretKey = () => {
  const secret = process.env.JWT_SECRET_KEY;
  if (!secret) throw new Error("JWT_SECRET_KEY no está definida");
  return new TextEncoder().encode(secret);
};

export async function createJWT(payload: Omit<AuthUser, "iat" | "exp">): Promise<string> {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 4 * 3600; // 4 horas

  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(getSecretKey());
}

export async function decodeJWT(token: string): Promise<AuthUser | { error: string }> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload as unknown as AuthUser;
  } catch (e) {
    const err = e as Error;
    if (err.name === "JWTExpired") return { error: "Token has expired" };
    if (err.name === "JWTInvalid") return { error: "Invalid token" };
    return { error: "Invalid token" };
  }
}
