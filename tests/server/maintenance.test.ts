import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { ABANDON_MS, newProfile } from "../../src/core";
import { signIn } from "../../src/server/accounts";
import { createBattleFor, parseNewBattle, settleAbandoned } from "../../src/server/battles";
import { DrizzleAccountStore } from "../../src/server/db/accounts";
import { deleteGuests, deleteStaleRooms, staleGuestIds, staleMatchIds } from "../../src/server/db/maintenance";
import { DrizzlePvpStore } from "../../src/server/db/pvp";
import { DrizzleProfileStore } from "../../src/server/db/profiles";
import { DrizzleMatchStore, type Db } from "../../src/server/db/store";
import { loadProfile } from "../../src/server/profiles";

const T0 = 5_000_000;
const DAY = 24 * 60 * 60 * 1000;
const input = parseNewBattle({ mode: "1v1", element: "moc", profession: "tuongSi", companions: [], difficulty: "easy" })!;

async function setup() {
  const db = drizzle(new PGlite()) as unknown as Db;
  await migrate(db as never, { migrationsFolder: "drizzle" });
  return { db, store: new DrizzleMatchStore(db), profiles: new DrizzleProfileStore(db), accounts: new DrizzleAccountStore(db) };
}

describe("việc định kỳ (Postgres qua PGlite)", () => {
  it("chốt trận bỏ dở quá 24 giờ một lần, không có kinh nghiệm như đầu hàng, không đụng trận còn mới", async () => {
    const { db, store, profiles } = await setup();
    let n = 0;
    const deps = { store, profiles, seed: 7, newId: () => `m_${++n}` };
    await createBattleFor("g_old", input, { ...deps, now: T0 });
    await createBattleFor("g_new", input, { ...deps, now: T0 + 2 * DAY });
    const now = T0 + ABANDON_MS + DAY;
    const ids = await staleMatchIds(db, now - ABANDON_MS, 10);
    assert.deepEqual(ids, ["m_1"]);
    assert.equal(await settleAbandoned(ids, { store, profiles, now }), 1);
    assert.ok((await store.get("m_1"))!.match.forfeited);
    // Bỏ trận tính như đầu hàng: thua, không có kinh nghiệm (Shan 23/12/2026).
    assert.equal((await loadProfile(profiles, "g_old")).profile.main.xp, 0);
    // Đã chốt thì lần sau không còn trong danh sách.
    assert.deepEqual(await staleMatchIds(db, now - ABANDON_MS, 10), []);
  });

  it("xóa khách không chơi quá 30 ngày, giữ tài khoản đã đăng nhập và khách còn chơi", async () => {
    const { db, store, profiles, accounts } = await setup();
    let n = 0;
    const deps = { store, profiles, seed: 7, newId: () => `m_${++n}` };
    await createBattleFor("g_cu", input, { ...deps, now: T0 });
    await profiles.put("g_cu", newProfile(), 0, T0);
    await createBattleFor("g_acc", input, { ...deps, now: T0 });
    await signIn(accounts, { provider: "github", subject: "1", name: "Shan", avatarUrl: null }, "g_acc", T0, () => "x");
    await profiles.put("g_moi", newProfile(), 0, T0 + 40 * DAY);
    const before = T0 + 10 * DAY;
    const stale = await staleGuestIds(db, before, 10);
    assert.deepEqual(stale, ["g_cu"]);
    await deleteGuests(db, stale);
    assert.equal(await store.get("m_1"), null);
    assert.equal(await profiles.get("g_cu"), null);
    assert.ok(await store.get("m_2"));
    assert.ok(await profiles.get("g_moi"));
    await deleteGuests(db, []);
  });

  it("xóa phòng 3vs3 bỏ không quá một ngày cùng liên kết phòng của người trong đó, giữ phòng còn mới", async () => {
    const { db } = await setup();
    const pvp = new DrizzlePvpStore(db);
    const room = (code: string, at: number) => ({ code, host: "a", status: "open" as const, access: "locked" as const, slots: [], fillAi: false, matchId: null, seq: 1, createdAt: at, updatedAt: at });
    await pvp.createRoom(room("OLDAAA", T0));
    await pvp.createRoom(room("NEWAAA", T0 + 2 * DAY));
    await pvp.setMember("a", "OLDAAA");
    await pvp.setMember("b", "NEWAAA");
    assert.equal(await deleteStaleRooms(db, T0 + DAY), 1);
    assert.equal(await pvp.getRoom("OLDAAA"), null);
    assert.ok(await pvp.getRoom("NEWAAA"));
    assert.equal(await pvp.roomCodeOf("a"), null);
    assert.equal(await pvp.roomCodeOf("b"), "NEWAAA");
  });
});
