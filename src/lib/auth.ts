import { decodeJWT } from "./jwt";
import type { AuthUser } from "@/types";

/**
 * Obtiene el usuario autenticado desde el header Authorization.
 * Para usar en API Routes y Server Components.
 */
export async function getUserFromHeaders(request: Request): Promise<AuthUser | null> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.slice(7);
  const decoded = await decodeJWT(token);

  if ("error" in decoded) return null;
  return decoded;
}

/**
 * Retorna una respuesta 401 estandarizada.
 */
export function unauthorizedResponse(message = "Usuario no autenticado") {
  return Response.json({ status: 401, message }, { status: 401 });
}

/**
 * Retorna una respuesta 403 estandarizada.
 */
export function forbiddenResponse(message = "Acceso denegado") {
  return Response.json({ status: 403, message }, { status: 403 });
}
