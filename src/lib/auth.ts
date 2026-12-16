import crypto from "crypto";
import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import { execSql, queryRows } from "@/lib/db";

export const SESSION_COOKIE_NAME = "os_session";

export interface AdminUser {
  id: number;
  adminCode: string;
  fullName: string;
  initials: string;
  role: "Super Admin" | "Admin Pelabuhan";
}

interface AdminSessionRow extends RowDataPacket {
  id: number;
  admin_code: string;
  full_name: string;
  initials: string;
  role: "Super Admin" | "Admin Pelabuhan";
}

export function hashSecret(plainText: string, salt?: string): string {
  const actualSalt = salt ?? crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainText, actualSalt, 64).toString("hex");
  return `${actualSalt}:${derived}`;
}

export function verifySecret(plainText: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(plainText, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export async function createAdminSession(
  adminId: number,
  rememberMe: boolean
): Promise<{ token: string; maxAgeSeconds: number }> {
  const token = crypto.randomBytes(32).toString("hex");
  const maxAgeSeconds = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 12;
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);

  await execSql(
    "INSERT INTO admin_sessions (token, admin_id, remember_me, expires_at) VALUES (?, ?, ?, ?)",
    [token, adminId, rememberMe ? 1 : 0, expiresAt]
  );

  return { token, maxAgeSeconds };
}

export async function deleteAdminSession(token: string): Promise<void> {
  await execSql("DELETE FROM admin_sessions WHERE token = ?", [token]);
}

export async function getSessionAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const rows = await queryRows<AdminSessionRow>(
    `SELECT a.id, a.admin_code, a.full_name, a.initials, a.role
     FROM admin_sessions s
     INNER JOIN admins a ON a.id = s.admin_id
     WHERE s.token = ? AND s.expires_at > NOW() AND a.is_active = 1
     LIMIT 1`,
    [token]
  );

  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    id: row.id,
    adminCode: row.admin_code,
    fullName: row.full_name,
    initials: row.initials,
    role: row.role,
  };
}
