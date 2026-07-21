import "server-only";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { env, requireEnv } from "@/server/env";

export const roles = ["viewer", "agent", "manager", "admin", "owner"] as const;
export type Role = (typeof roles)[number];
export type Session = { userId: string; businessId: string; role: Role };

const rank = new Map(roles.map((role, index) => [role, index]));
const secret = () => new TextEncoder().encode(requireEnv("AUTH_SECRET").AUTH_SECRET);

export async function createSessionToken(session: Session) {
  return new SignJWT({ businessId: session.businessId, role: session.role })
    .setProtectedHeader({ alg: "HS256" }).setSubject(session.userId).setIssuedAt().setExpirationTime("8h").sign(secret());
}

export async function getSession(): Promise<Session | null> {
  if (!env.AUTH_SECRET) return null;
  const token = (await cookies()).get("fist_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.businessId !== "string" || !roles.includes(payload.role as Role)) return null;
    return { userId: payload.sub, businessId: payload.businessId, role: payload.role as Role };
  } catch { return null; }
}

export async function requireRole(minimum: Role) {
  const session = await getSession();
  if (!session) throw new AuthError("Authentication required", 401);
  if ((rank.get(session.role) ?? -1) < (rank.get(minimum) ?? Infinity)) throw new AuthError("Insufficient permissions", 403);
  return session;
}

export class AuthError extends Error { constructor(message: string, public status: 401 | 403) { super(message); } }
