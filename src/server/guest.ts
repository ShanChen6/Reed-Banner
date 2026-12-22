// Tài khoản khách: id ngẫu nhiên lưu trong cookie có chữ ký HMAC, để client không giả được id người khác.
// Xem docs/07-architecture/ha-tang.md mục 4. Đăng nhập OAuth sẽ gắn danh tính vào chính tài khoản này.

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const GUEST_COOKIE = "colau_guest";

const DEV_SECRET = "co-lau-dev-secret-khong-dung-cho-production";

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("Thiếu biến môi trường SESSION_SECRET");
  return DEV_SECRET;
}

function sign(id: string, key: string): string {
  return createHmac("sha256", key).update(id).digest("base64url");
}

/** Danh tính ghi trong cookie. `version` phải khớp số phiên của tài khoản thì cookie mới còn dùng được (xem ./cookieOwner). */
export interface CookieIdentity {
  readonly id: string;
  readonly version: number;
}

/**
 * Giá trị cookie: `<id>.<chữ ký>` khi số phiên là 0 (khách, tài khoản chưa đổi mật khẩu lần nào, cookie phát trước
 * 23/12/2026), `<id>.<số phiên>.<chữ ký>` khi lớn hơn. Id không có dấu chấm.
 */
export function signGuest(id: string, version = 0, key = secret()): string {
  const payload = version > 0 ? `${id}.${version}` : id;
  return `${payload}.${sign(payload, key)}`;
}

/** Danh tính trong cookie nếu chữ ký đúng, ngược lại null. Chưa kiểm số phiên. */
export function verifyGuest(value: string | undefined, key = secret()): CookieIdentity | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot <= 0) return null;
  const payload = value.slice(0, dot);
  const given = Buffer.from(value.slice(dot + 1));
  const expected = Buffer.from(sign(payload, key));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const [id = "", version] = payload.split(".");
  return { id, version: version === undefined ? 0 : Number(version) };
}

export function newGuestId(): string {
  return `g_${randomUUID()}`;
}
