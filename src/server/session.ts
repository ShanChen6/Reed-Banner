// Đọc tài khoản hiện tại trong server component (màn chơi /game dựng lần đầu).

import { cookies } from "next/headers";
import type { Account } from "./accounts";
import { cookieOwner } from "./cookieOwner";
import { GUEST_COOKIE } from "./guest";
import { accountStore } from "./store";

export interface CurrentUser {
  /** Id trong cookie (khách hoặc đã đăng nhập), null nếu chưa từng chơi online. */
  readonly id: string | null;
  /** Tài khoản đã đăng nhập; null nếu là khách. */
  readonly account: Account | null;
}

export async function currentUser(): Promise<CurrentUser> {
  const id = await cookieOwner((await cookies()).get(GUEST_COOKIE)?.value);
  return { id, account: id ? await accountStore().get(id) : null };
}
