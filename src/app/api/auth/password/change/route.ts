// POST /api/auth/password/change (form): đổi mật khẩu của tài khoản đang đăng nhập, rồi đăng xuất mọi máy để vào lại bằng mật
// khẩu mới (Shan 23/12/2026).

import { NextResponse, type NextRequest } from "next/server";
import { GUEST_COOKIE } from "@/server/guest";
import { formText, guestOf, sameOrigin } from "@/server/http";
import { changePassword } from "@/server/password";
import { accountStore } from "@/server/store";
import { formError } from "../redirect";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const id = await guestOf(request);
  if (!sameOrigin(request) || !id) return formError(request, "/game/change-password", "noPassword");
  const r = await changePassword(
    accountStore(),
    id,
    { current: formText(form, "current"), password: formText(form, "password"), confirm: formText(form, "confirm") },
    Date.now(),
  );
  if (!r.ok) return formError(request, "/game/change-password", r.error);
  const url = new URL("/game/login?passwordChanged=1", request.nextUrl.origin);
  const username = (await accountStore().get(id))?.username;
  if (username) url.searchParams.set("username", username);
  const res = NextResponse.redirect(url, 303);
  res.cookies.set(GUEST_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
