import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { BLUE, RED, chooseMove, legalMoves, replay, type Move } from "../../src/core/tam-quan-ky";
import { DrizzleTqkStore } from "../../src/server/db/tamQuanKy";
import type { Db } from "../../src/server/db/store";
import { QUICK_BOT_AFTER_MS, ROOM_LIVE_MS } from "../../src/core/rooms";
import { vnDay } from "../../src/core/vnTime";
import { MemoryProfileStore, loadProfile } from "../../src/server/profiles";
import {
  MemoryTqkStore,
  TQK_FIND_GOLD,
  TQK_GOLD,
  TQK_REWARDS_PER_DAY,
  TQK_ROOM_TTL_MS,
  tqkEnter,
  tqkFind,
  tqkGet,
  tqkHost,
  tqkJoin,
  tqkMove,
  tqkResignMatch,
  tqkRooms,
  tqkStartAi,
  type TqkDeps,
  type TqkResult,
  type TqkStore,
  type TqkView,
} from "../../src/server/tamQuanKy";

const T0 = 1_700_000_000_000;

async function makeDb(): Promise<TqkStore> {
  const db = drizzle(new PGlite());
  await migrate(db, { migrationsFolder: "drizzle" });
  return new DrizzleTqkStore(db as unknown as Db);
}

const stores: readonly [string, () => Promise<TqkStore>][] = [
  ["bộ nhớ", async () => new MemoryTqkStore()],
  ["Postgres (PGlite, cùng migration với Neon)", makeDb],
];

function harness(store: TqkStore) {
  let now = T0;
  let n = 0;
  let rand = 0;
  const profiles = new MemoryProfileStore();
  const deps = (): TqkDeps => ({
    store,
    profiles,
    now,
    newId: () => `m${++n}`,
    newCode: () => `ABC${String(234 + n).slice(-3)}`.replace(/[01]/g, "2"),
    nameOf: async (id) => `Tên ${id}`,
    rand: () => rand,
    // Máy yếu và xác định: luôn đi nước hợp lệ đầu tiên.
    think: (pos) => legalMoves(pos)[0] ?? null,
  });
  return { deps, profiles, tick: (ms: number) => (now += ms), roll: (v: number) => (rand = v) };
}

const view = (r: TqkResult): TqkView => {
  if (!r.ok) assert.fail(`lỗi ${r.error}`);
  return r.view;
};

/** Đỏ (người) đánh bằng máy dễ cho tới khi xong ván; máy Xanh đi nước đầu tiên nên Đỏ thắng nhanh. */
async function playToWin(h: ReturnType<typeof harness>, id: string): Promise<TqkView> {
  let v = view(await tqkGet("u1", id, h.deps()));
  for (let i = 0; i < 200 && !v.result; i++) {
    const move = chooseMove(replay([...v.moves] as Move[]), "easy", 1, () => 0).move!;
    v = view(await tqkMove("u1", id, move, h.deps()));
  }
  return v;
}

for (const [label, make] of stores) {
  describe(`Tam Quân Kỳ trên server (${label})`, () => {
    it("đấu sứ quân: máy đáp trong cùng request, thắng được vàng theo độ khó", async () => {
      const h = harness(await make());
      const start = view(await tqkStartAi("u1", { level: "hard", rival: "luDuong", human: RED }, h.deps()));
      assert.equal(start.you, RED);
      assert.equal(start.moves.length, 0);
      const first = legalMoves(replay([]))[0]!;
      const after = view(await tqkMove("u1", start.id, first, h.deps()));
      assert.equal(after.moves.length, 2, "nước của người và nước đáp của máy");
      const end = await playToWin(h, start.id);
      assert.equal(end.result?.winner, RED);
      assert.equal(end.status, "ended");
      assert.equal(end.reward, TQK_GOLD.hard);
      const p = await loadProfile(h.profiles, "u1");
      assert.equal(p.profile.gold - (await loadProfile(new MemoryProfileStore(), "x")).profile.gold, TQK_GOLD.hard);
      // Xem lại ván đã xong không cộng thêm.
      const again = view(await tqkGet("u1", start.id, h.deps()));
      assert.equal(again.reward, TQK_GOLD.hard);
      assert.equal((await loadProfile(h.profiles, "u1")).profile.gold, p.profile.gold);
      // Ván đủ dài thì cộng nhiệm vụ ngày đánh cờ, một lần mỗi ván.
      if (end.moves.length >= 10) assert.equal(p.profile.quests.dayStats.board, 1);
    });

    it("cầm Xanh thì máy đi trước; đi sai lượt hay sai luật bị từ chối", async () => {
      const h = harness(await make());
      const v = view(await tqkStartAi("u1", { level: "easy", rival: "luDuong", human: BLUE }, h.deps()));
      assert.equal(v.moves.length, 1);
      const pos = replay([...v.moves] as Move[]);
      const bad = { ...legalMoves(pos)[0]!, to: legalMoves(pos)[0]!.from };
      assert.deepEqual(await tqkMove("u1", v.id, bad, h.deps()), { ok: false, error: "illegal" });
      assert.deepEqual(await tqkMove("u2", v.id, legalMoves(pos)[0]!, h.deps()), { ok: false, error: "notMember" });
      assert.deepEqual(await tqkStartAi("u1", { level: "godlike", rival: "x", human: RED }, h.deps()), { ok: false, error: "badRequest" });
    });

    it(`tối đa ${TQK_REWARDS_PER_DAY} ván có vàng mỗi ngày; thua hay đầu hàng không có vàng`, async () => {
      const h = harness(await make());
      const lost = view(await tqkStartAi("u1", { level: "easy", rival: "luDuong", human: RED }, h.deps()));
      const resigned = view(await tqkResignMatch("u1", lost.id, h.deps()));
      assert.equal(resigned.result?.winner, BLUE);
      assert.equal(resigned.reward, null);
      assert.equal(resigned.rewardCapped, false);
      for (let i = 0; i < TQK_REWARDS_PER_DAY; i++) {
        const s = view(await tqkStartAi("u1", { level: "easy", rival: "luDuong", human: RED }, h.deps()));
        assert.equal((await playToWin(h, s.id)).reward, TQK_GOLD.easy);
      }
      const extra = view(await tqkStartAi("u1", { level: "easy", rival: "luDuong", human: RED }, h.deps()));
      const capped = await playToWin(h, extra.id);
      assert.equal(capped.reward, null);
      assert.equal(capped.rewardCapped, true);
      h.tick(24 * 60 * 60_000);
      const tomorrow = view(await tqkStartAi("u1", { level: "easy", rival: "luDuong", human: RED }, h.deps()));
      assert.equal((await playToWin(h, tomorrow.id)).reward, TQK_GOLD.easy);
    });

    it("online: mở phòng, vào bằng mã, hai bên đi lần lượt, không có vàng", async () => {
      const h = harness(await make());
      const room = view(await tqkHost("u1", { clock: 10, rival: "luDuong" }, h.deps()));
      assert.equal(room.status, "waiting");
      assert.ok(room.code);
      assert.deepEqual(await tqkMove("u1", room.id, legalMoves(replay([]))[0]!, h.deps()), { ok: false, error: "waiting" });
      assert.deepEqual(await tqkJoin("u1", room.code!, h.deps()), { ok: false, error: "ownRoom" });
      const joined = view(await tqkJoin("u2", room.code!, h.deps()));
      assert.equal(joined.you, BLUE);
      assert.equal(joined.status, "playing");
      assert.deepEqual(joined.names, { r: "Tên u1", b: "Tên u2" });
      assert.deepEqual(await tqkJoin("u3", room.code!, h.deps()), { ok: false, error: "notFound" });
      h.tick(3000);
      const m1 = legalMoves(replay([]))[0]!;
      assert.deepEqual(await tqkMove("u2", room.id, m1, h.deps()), { ok: false, error: "notYourTurn" });
      const v1 = view(await tqkMove("u1", room.id, m1, h.deps()));
      assert.equal(v1.moves.length, 1, "online không có máy đáp");
      assert.equal(v1.timeLeft.r, 10 * 60_000 - 3000);
      const seen = view(await tqkGet("u2", room.id, h.deps()));
      assert.equal(seen.seq, v1.seq);
      const v2 = view(await tqkResignMatch("u2", room.id, h.deps()));
      assert.equal(v2.result?.winner, RED);
      assert.equal(v2.reward, null);
      assert.equal(v2.rewardCapped, false);
    });

    it("online: hết giờ xử khi có người hỏi ván; phòng chờ quá lâu thì mã hết hạn", async () => {
      const h = harness(await make());
      const room = view(await tqkHost("u1", { clock: 10, rival: "luDuong" }, h.deps()));
      view(await tqkJoin("u2", room.code!, h.deps()));
      h.tick(10 * 60_000 + 1);
      const v = view(await tqkGet("u2", room.id, h.deps()));
      assert.deepEqual(v.result, { winner: BLUE, reason: "timeout" });
      assert.equal(v.status, "ended");
      const old = view(await tqkHost("u1", { clock: 15, rival: "luDuong" }, h.deps()));
      h.tick(TQK_ROOM_TTL_MS + 1);
      assert.deepEqual(await tqkJoin("u2", old.code!, h.deps()), { ok: false, error: "notFound" });
      const cancelled = view(await tqkResignMatch("u1", old.id, h.deps()));
      assert.equal(cancelled.status, "ended");
      assert.deepEqual(await tqkHost("u1", { clock: 7, rival: "luDuong" }, h.deps()), { ok: false, error: "badRequest" });
    });

    it("hủy phòng: đóng phòng đang chờ, nhưng vừa có người vào thì không tính là đầu hàng", async () => {
      const h = harness(await make());
      const empty = view(await tqkHost("u1", { clock: 10, rival: "luDuong" }, h.deps()));
      assert.equal(view(await tqkResignMatch("u1", empty.id, h.deps(), true)).status, "ended");
      const room = view(await tqkHost("u1", { clock: 10, rival: "luDuong" }, h.deps()));
      view(await tqkJoin("u2", room.code!, h.deps()));
      assert.deepEqual(await tqkResignMatch("u1", room.id, h.deps(), true), { ok: false, error: "started" });
      assert.equal(view(await tqkGet("u1", room.id, h.deps())).status, "playing");
    });

    it("đủ hai người mới bốc phe: chủ phòng có thể cầm Xanh đi sau", async () => {
      const h = harness(await make());
      h.roll(0.9);
      const room = view(await tqkHost("u1", { clock: 10, rival: "luDuong" }, h.deps()));
      const joined = view(await tqkJoin("u2", room.code!, h.deps()));
      assert.equal(joined.you, RED);
      assert.deepEqual(joined.names, { r: "Tên u2", b: "Tên u1" });
      assert.equal(view(await tqkGet("u1", room.id, h.deps())).you, BLUE);
      assert.equal(view(await tqkMove("u2", room.id, legalMoves(replay([]))[0]!, h.deps())).moves.length, 1);
    });

    it("phòng công khai hiện trong danh sách khi chủ phòng còn chờ; phòng khóa thì không và phải có mã", async () => {
      const h = harness(await make());
      const locked = view(await tqkHost("u1", { clock: 10, rival: "luDuong" }, h.deps()));
      const open = view(await tqkHost("u2", { clock: 15, rival: "luDuong", access: "public" }, h.deps()));
      const rooms = await tqkRooms("u3", h.deps());
      assert.deepEqual(rooms.map((r) => [r.id, r.host, r.clockMs]), [[open.id, "Tên u2", 15 * 60_000]]);
      assert.deepEqual(await tqkRooms("u2", h.deps()), [], "không thấy phòng của mình");
      assert.deepEqual(await tqkEnter("u3", locked.id, h.deps()), { ok: false, error: "notFound" });
      // Chủ phòng còn hỏi thì phòng còn hiện, vắng quá ROOM_LIVE_MS thì mất khỏi danh sách.
      h.tick(ROOM_LIVE_MS - 1000);
      view(await tqkGet("u2", open.id, h.deps()));
      h.tick(ROOM_LIVE_MS - 1000);
      assert.equal((await tqkRooms("u3", h.deps())).length, 1);
      h.tick(2000);
      assert.equal((await tqkRooms("u3", h.deps())).length, 0);
      const joined = view(await tqkEnter("u3", open.id, h.deps()));
      assert.equal(joined.status, "playing");
      assert.deepEqual(await tqkEnter("u4", open.id, h.deps()), { ok: false, error: "started" });
    });

    it("Tìm trận: vào phòng đang tìm, thắng có vàng cho người thắng; đầu hàng sớm thì không", async () => {
      const h = harness(await make());
      const first = view(await tqkFind("u1", { clock: 15, rival: "luDuong" }, h.deps()));
      assert.equal(first.status, "waiting");
      assert.equal(first.code, null, "phòng Tìm trận không đưa mã");
      assert.deepEqual(await tqkRooms("u2", h.deps()), [], "phòng Tìm trận không cho chọn");
      const met = view(await tqkFind("u2", { clock: 30, rival: "luDuong" }, h.deps()));
      assert.equal(met.id, first.id);
      assert.equal(met.you, BLUE);
      const early = view(await tqkResignMatch("u1", met.id, h.deps()));
      assert.equal(early.rewardCapped, false);
      assert.equal(view(await tqkGet("u2", met.id, h.deps())).reward, null, "ván quá ngắn");

      const a = view(await tqkFind("u1", { clock: 15, rival: "luDuong" }, h.deps()));
      view(await tqkFind("u2", { clock: 15, rival: "luDuong" }, h.deps()));
      for (let i = 0; i < 12; i++) {
        const v = view(await tqkGet("u1", a.id, h.deps()));
        assert.equal(v.result, null);
        view(await tqkMove(i % 2 ? "u2" : "u1", a.id, legalMoves(replay([...v.moves] as Move[]))[0]!, h.deps()));
      }
      const before = (await loadProfile(h.profiles, "u2")).profile.gold;
      const lost = view(await tqkResignMatch("u1", a.id, h.deps()));
      assert.equal(lost.reward, null);
      assert.equal(lost.gold, undefined);
      const won = view(await tqkGet("u2", a.id, h.deps()));
      assert.equal(won.reward, TQK_FIND_GOLD);
      assert.equal((await loadProfile(h.profiles, "u2")).profile.gold, before + TQK_FIND_GOLD);
      assert.equal(await h.deps().store.rewardsOn("u2", won.reward ? vnDay(T0) : ""), 1, "tính vào hạn ngày của người thắng");
    });

    it("Tìm trận cùng lúc thì gộp về phòng mở trước; phòng công khai mở sau cũng ghép được, không có vàng", async () => {
      const store = await make();
      const h = harness(store);
      const a = view(await tqkFind("u1", { clock: 15, rival: "luDuong" }, h.deps()));
      h.tick(10);
      // Hai người bấm cùng lúc nên mỗi người một phòng: tạo tay phòng thứ hai.
      const b = view(await tqkHost("u2", { clock: 15, rival: "luDuong", access: "public" }, h.deps()));
      await store.save({ ...(await store.get(b.id))!, access: "quick" }, 0);
      assert.equal(view(await tqkGet("u1", a.id, h.deps())).status, "waiting", "phòng mở trước đứng yên");
      const merged = view(await tqkGet("u2", b.id, h.deps()));
      assert.equal(merged.id, a.id);
      assert.equal(merged.status, "playing");
      assert.equal((await store.get(b.id))!.status, "ended");

      const c = view(await tqkFind("u3", { clock: 15, rival: "luDuong" }, h.deps()));
      const d = view(await tqkHost("u4", { clock: 15, rival: "luDuong", access: "public" }, h.deps()));
      const went = view(await tqkGet("u3", c.id, h.deps()));
      assert.equal(went.id, d.id);
      assert.equal(went.access, "public");
    });

    it("Tìm trận quá giờ thì sứ quân máy vào thay, thành ván có thưởng; phòng tự mở thì chờ tiếp", async () => {
      const h = harness(await make());
      const own = view(await tqkHost("u2", { clock: 15, rival: "luDuong", access: "public" }, h.deps()));
      const v = view(await tqkFind("u1", { clock: 15, rival: "luDuong" }, h.deps()));
      assert.equal(v.id, own.id, "có phòng công khai thì vào luôn");
      const alone = view(await tqkFind("u3", { clock: 15, rival: "luDuong" }, h.deps()));
      h.tick(QUICK_BOT_AFTER_MS - 1);
      assert.equal(view(await tqkGet("u3", alone.id, h.deps())).status, "waiting");
      h.tick(1);
      h.roll(0.9);
      const bot = view(await tqkGet("u3", alone.id, h.deps()));
      assert.equal(bot.status, "playing");
      assert.equal(bot.mode, "ai");
      assert.equal(bot.level, "medium");
      assert.equal(bot.you, BLUE);
      assert.equal(bot.moves.length, 1, "máy cầm Đỏ thì đi trước ngay");
      const mine = view(await tqkHost("u5", { clock: 15, rival: "luDuong", access: "public" }, h.deps()));
      h.tick(5 * 60_000);
      assert.equal(view(await tqkGet("u5", mine.id, h.deps())).status, "waiting");
      h.tick(TQK_ROOM_TTL_MS);
      assert.equal(view(await tqkGet("u5", mine.id, h.deps())).status, "ended", "phòng quá hạn tự đóng");
    });
  });
}
