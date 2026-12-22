import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import { GET as arenaGet } from "../../src/app/api/arena/route";
import { POST as changeRoute } from "../../src/app/api/auth/password/change/route";
import { POST as loginRoute } from "../../src/app/api/auth/password/login/route";
import { POST as registerRoute } from "../../src/app/api/auth/password/register/route";
import { POST as resetRoute } from "../../src/app/api/auth/password/reset/route";
import { cookieOwner } from "../../src/server/cookieOwner";
import { signGuest } from "../../src/server/guest";
import { requestPasswordReset } from "../../src/server/recovery";
import { accountStore } from "../../src/server/store";

const ORIGIN = "http://localhost";
const saved = { secret: process.env.SESSION_SECRET, db: process.env.DATABASE_URL };

function form(path: string, fields: Record<string, string>, cookie?: string) {
  return new NextRequest(`${ORIGIN}${path}`, {
    method: "POST",
    headers: { origin: ORIGIN, "content-type": "application/x-www-form-urlencoded", ...(cookie ? { cookie: `colau_guest=${cookie}` } : {}) },
    body: new URLSearchParams(fields).toString(),
  });
}
const cookieOf = (res: Response) => /colau_guest=([^;]*)/.exec(res.headers.get("set-cookie") ?? "")?.[1] ?? "";
const signIn = async (username: string, password: string) => cookieOf(await loginRoute(form("/api/auth/password/login", { username, password })));

describe("đổi mật lệnh thì đăng xuất mọi máy", () => {
  beforeEach(() => {
    delete process.env.DATABASE_URL;
    process.env.SESSION_SECRET = "khoa-test-phien";
  });
  afterEach(() => {
    for (const [k, v] of [["SESSION_SECRET", saved.secret], ["DATABASE_URL", saved.db]] as const) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it("đổi mật khẩu: cookie của mọi máy hết hiệu lực, đăng nhập lại thì vào đúng tài khoản cũ", async () => {
    const first = cookieOf(await registerRoute(form("/api/auth/password/register", { username: "phien_a", password: "matkhau-cu", confirm: "matkhau-cu" })));
    const other = await signIn("phien_a", "matkhau-cu");
    const id = await cookieOwner(first);
    assert.ok(id);
    assert.equal(await cookieOwner(other), id);

    // Nhập sai mật khẩu hiện tại thì không máy nào bị đăng xuất.
    const change = { password: "matkhau-moi", confirm: "matkhau-moi" };
    await changeRoute(form("/api/auth/password/change", { ...change, current: "sai-mat-khau" }, first));
    assert.equal(await cookieOwner(other), id);

    const res = await changeRoute(form("/api/auth/password/change", { ...change, current: "matkhau-cu" }, first));
    assert.match(res.headers.get("location") ?? "", /passwordChanged=1/);
    assert.equal(cookieOf(res), "");
    assert.equal(await cookieOwner(first), null);
    assert.equal(await cookieOwner(other), null);
    const blocked = await arenaGet(new NextRequest(`${ORIGIN}/api/arena`, { headers: { cookie: `colau_guest=${other}` } }));
    assert.equal(blocked.status, 401);

    assert.equal(await signIn("phien_a", "matkhau-cu"), "");
    assert.equal(await cookieOwner(await signIn("phien_a", "matkhau-moi")), id);
  });

  it("đặt lại mật khẩu qua thư: máy khác bị đăng xuất, máy đang đặt lại vào luôn", async () => {
    const other = cookieOf(await registerRoute(form("/api/auth/password/register", { username: "phien_b", password: "matkhau-cu", confirm: "matkhau-cu" })));
    const id = (await cookieOwner(other))!;
    await accountStore().setEmail(id, "phien-b@example.com");
    const mail = await requestPasswordReset(accountStore(), "phien_b", Date.now(), ORIGIN);
    const token = /token=([\w-]+)/.exec(mail!.text)![1]!;
    const res = await resetRoute(form("/api/auth/password/reset", { token, password: "matkhau-moi", confirm: "matkhau-moi" }));
    assert.equal(await cookieOwner(other), null);
    assert.equal(await cookieOwner(cookieOf(res)), id);
  });

  it("cookie khách và cookie phát trước khi có số phiên vẫn dùng được", async () => {
    assert.equal(await cookieOwner(signGuest("g_khach_cu")), "g_khach_cu");
    assert.equal(await cookieOwner(undefined), null);
    assert.equal(await cookieOwner("g_khach_cu.sai"), null);
  });
});
