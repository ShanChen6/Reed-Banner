// POST /api/auth/password/login (form): đăng nhập bằng tên đăng nhập + mật khẩu. Form gửi bằng fetch (Accept: application/json)
// thì trả JSON `{ to }` hoặc `{ error }` để trang không phải tải lại khi sai; form thường thì chuyển hướng như trước.

import { NextResponse, type NextRequest } from "next/server";
import { formText, LOGIN_MAX_AGE, sameOrigin, setAccountCookie } from "@/server/http";
import { safeReturnTo } from "@/server/oauth";
import { login, type PasswordError } from "@/server/password";
import { accountStore } from "@/server/store";
import { formError } from "../redirect";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const returnTo = safeReturnTo(formText(form, "returnTo"));
  const username = formText(form, "username");
  const json = (request.headers.get("accept") ?? "").includes("application/json");
  const fail = (error: PasswordError) =>
    json ? NextResponse.json({ error }, { headers: { "cache-control": "no-store" } }) : formError(request, "/game/login", error, username, returnTo);
  if (!sameOrigin(request)) return fail("wrong");
  const r = await login(accountStore(), { username, password: formText(form, "password") }, Date.now());
  if (!r.ok) return fail(r.error);
  const res = json ? NextResponse.json({ to: returnTo }, { headers: { "cache-control": "no-store" } }) : NextResponse.redirect(new URL(returnTo, request.nextUrl.origin), 303);
  setAccountCookie(res, r.accountId, LOGIN_MAX_AGE);
  return res;
}
