// Tài khoản đứng sau cookie. Đổi hoặc đặt lại mật khẩu thì số phiên của tài khoản tăng một, nên cookie ở mọi máy
// đã phát trước đó hết hiệu lực ngay ở request kế tiếp (Shan 23/12/2026).

import { verifyGuest } from "./guest";
import { accountStore } from "./store";

/** Id tài khoản (khách hoặc đã đăng nhập) nếu cookie đúng chữ ký và còn phiên, ngược lại null. */
export async function cookieOwner(value: string | undefined): Promise<string | null> {
  const cookie = verifyGuest(value);
  if (!cookie) return null;
  return (await accountStore().sessionVersion(cookie.id)) === cookie.version ? cookie.id : null;
}
