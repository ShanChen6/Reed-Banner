import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { DTK_COLORS, DTK_GOLD, DTK_REWARDS_PER_DAY, DTK_TURN_MS, OPENING_MS, chooseAction } from "../../src/core/dien-trang-ky";
import { QUICK_BOT_AFTER_MS } from "../../src/core/rooms";
import { MemoryProfileStore, loadProfile } from "../../src/server/profiles";
import { DrizzleDtkStore } from "../../src/server/db/dienTrangKy";
import type { Db } from "../../src/server/db/store";
import {
  MemoryDtkStore,
  dtkAct,
  dtkAddBot,
  dtkEnter,
  dtkFind,
  dtkGet,
  dtkHost,
  dtkJoin,
  dtkRooms,
  dtkSetColor,
  dtkRemoveSeat,
  dtkResign,
  dtkStart,
  dtkStartAi,
  parseDtkAction,
  type DtkApiResult,
  type DtkDeps,
  type DtkStore,
  type DtkView,
} from "../../src/server/dienTrangKy";

const T0 = 1_700_000_000_000;

async function makeDb(): Promise<DtkStore> {
  const db = drizzle(new PGlite());
  await migrate(db, { migrationsFolder: "drizzle" });
  return new DrizzleDtkStore(db as unknown as Db);
}

const stores: readonly [string, () => Promise<DtkStore>][] = [
  ["bộ nhớ", async () => new MemoryDtkStore()],
  ["Postgres (PGlite, cùng migration với Neon)", makeDb],
];

function harness(store: DtkStore) {
  let now = T0;
  let n = 0;
  const profiles = new MemoryProfileStore();
  const deps = (): DtkDeps => ({
    store,
    profiles,
    now,
    newId: () => `dtk-${++n}`,
    newCode: () => `ROOM${n}`.padEnd(6, "X").slice(0, 6),
    newSeed: () => 1000 + n,
    nameOf: async (id) => `Tên ${id}`,
  });
  return { deps, profiles, tick: (ms: number) => (now += ms) };
}

function ok(r: DtkApiResult): DtkView {
  assert.ok(r.ok, r.ok ? "" : r.error);
  return r.view;
}

/** Người chơi ra lệnh như máy cho tới khi ván xong. */
async function playOut(h: ReturnType<typeof harness>, owner: string, v: DtkView): Promise<DtkView> {
  for (let i = 0; i < 5000 && v.state && v.state.phase.k !== "ended"; i++) {
    assert.equal(v.state.turn, v.you, "máy phải đi hết trước khi trả về");
    v = ok(await dtkAct(owner, v.id, chooseAction(v.state), h.deps()));
  }
  return v;
}

for (const [label, make] of stores) {
  describe(`Điền Trang Ký trên server (${label})`, () => {
    it("đấu sứ quân: máy đi ngay, xong ván cộng vàng theo hạng", async () => {
      const h = harness(await make());
      const before = (await loadProfile(h.profiles, "a")).profile.gold;
      let v = ok(await dtkStartAi("a", { element: "hoa", rivals: ["tranLam", "lyKhue", "doCanhThac"] }, h.deps()));
      assert.equal(v.seats.length, 4);
      assert.equal(new Set(v.seats.map((s) => s.element)).size, 4);
      v = await playOut(h, "a", v);
      assert.equal(v.status, "ended");
      const rank = v.state!.ranking!.indexOf(v.you);
      const due = DTK_GOLD[4]![rank]!;
      assert.equal(v.reward, due > 0 ? due : null);
      assert.equal((await loadProfile(h.profiles, "a")).profile.gold - before, due);
    });

    it("giới hạn số ván có vàng mỗi ngày", async () => {
      const h = harness(await make());
      let paid = 0;
      let capped = 0;
      for (let g = 0; g < 12 && capped === 0; g++) {
        let v = ok(await dtkStartAi("a", { element: "kim", rivals: ["kieuThuan"] }, h.deps()));
        v = await playOut(h, "a", v);
        if (v.reward) paid++;
        if (v.rewardCapped) capped++;
      }
      assert.equal(paid, DTK_REWARDS_PER_DAY);
      assert.equal(capped, 1);
    });

    it("lệnh sai và người ngoài bị chặn", async () => {
      const h = harness(await make());
      assert.deepEqual(await dtkStartAi("a", { element: "hoa", rivals: [] }, h.deps()), { ok: false, error: "badRequest" });
      assert.deepEqual(await dtkStartAi("a", { element: "hoa", rivals: ["tranLam", "tranLam"] }, h.deps()), { ok: false, error: "badRequest" });
      const v = ok(await dtkStartAi("a", { element: "hoa", rivals: ["tranLam"] }, h.deps()));
      assert.deepEqual(await dtkGet("b", v.id, h.deps()), { ok: false, error: "notMember" });
      assert.deepEqual(await dtkAct("a", v.id, { t: "pay" }, h.deps()), { ok: false, error: "illegal" });
      assert.equal(parseDtkAction({ t: "buy", level: 2 })?.t, "buy");
      assert.equal(parseDtkAction({ t: "buy", level: -1 }), null);
      assert.equal(parseDtkAction({ t: "hack" }), null);
    });

    it("phòng mã: vào phòng, thêm máy, khai cuộc, quá giờ thì máy đi thay", async () => {
      const h = harness(await make());
      const room = ok(await dtkHost("a", { element: "thuy" }, h.deps()));
      assert.ok(room.code);
      // Cùng hệ vẫn được; màu chia ngẫu nhiên lúc vào, không trùng; đổi được nhưng màu ghế khác giữ thì bị khóa.
      const joined = ok(await dtkJoin("b", room.code!, { element: "thuy" }, h.deps()));
      assert.equal(joined.you, 1);
      assert.equal(joined.seats[1]!.element, "thuy");
      const [ca, cb] = joined.seats.map((x) => x.color);
      assert.notEqual(ca, cb);
      assert.deepEqual(await dtkSetColor("b", room.id, ca, h.deps()), { ok: false, error: "colorTaken" });
      const spare = DTK_COLORS.find((c) => c.id !== ca && c.id !== cb)!.id;
      assert.equal(ok(await dtkSetColor("b", room.id, spare, h.deps())).seats[1]!.color, spare);
      assert.deepEqual(await dtkAddBot("b", room.id, "tranLam", h.deps()), { ok: false, error: "notHost" });
      ok(await dtkAddBot("a", room.id, "tranLam", h.deps()));
      ok(await dtkAddBot("a", room.id, "lyKhue", h.deps()));
      assert.deepEqual(await dtkJoin("c", room.code!, { element: "kim" }, h.deps()), { ok: false, error: "full" });
      ok(await dtkRemoveSeat("a", room.id, 3, h.deps()));
      const started = ok(await dtkStart("a", room.id, h.deps()));
      assert.equal(started.status, "playing");
      assert.equal(new Set(started.state!.players.map((p) => p.color)).size, started.state!.players.length);
      assert.equal(started.state!.turn, 0);
      assert.equal(started.turnLeftMs, DTK_TURN_MS);

      // Người ghế 0 để quá giờ: máy đi thay, lượt sang người khác.
      h.tick(OPENING_MS + DTK_TURN_MS + 1);
      const after = ok(await dtkGet("b", room.id, h.deps()));
      assert.ok(after.seq > started.seq);
      assert.ok(after.state!.log.length > started.state!.log.length);
    });

    it("phòng mã: cả hai người chơi tới cuối, mỗi người nhận vàng theo hạng của mình", async () => {
      const h = harness(await make());
      const room = ok(await dtkHost("a", { element: "hoa" }, h.deps()));
      ok(await dtkJoin("b", room.code!, { element: "moc" }, h.deps()));
      let v = ok(await dtkStart("a", room.id, h.deps()));
      // Ghế xáo lúc khai cuộc: tìm ghế của a theo góc nhìn của a.
      const seatA = v.you;
      for (let i = 0; i < 6000 && v.state!.phase.k !== "ended"; i++) {
        const who = v.state!.turn === seatA ? "a" : "b";
        v = ok(await dtkAct(who, v.id, chooseAction(v.state!), h.deps()));
      }
      assert.equal(v.status, "ended");
      const winner = v.state!.ranking![0] === seatA ? "a" : "b";
      const w = ok(await dtkGet(winner, v.id, h.deps()));
      assert.equal(w.reward, DTK_GOLD[2]![0]);
    });

    it("rời ván: chủ phòng rời phòng chờ là đóng phòng; đang chơi thì như phá sản", async () => {
      const h = harness(await make());
      const room = ok(await dtkHost("a", { element: "hoa" }, h.deps()));
      ok(await dtkJoin("b", room.code!, { element: "moc" }, h.deps()));
      const left = ok(await dtkResign("b", room.id, h.deps()));
      assert.equal(left.you, -1);
      const closed = ok(await dtkResign("a", room.id, h.deps()));
      assert.equal(closed.status, "ended");

      const v = ok(await dtkStartAi("a", { element: "hoa", rivals: ["tranLam", "lyKhue"] }, h.deps()));
      const gave = ok(await dtkResign("a", v.id, h.deps()));
      assert.equal(gave.status, "ended");
      assert.equal(gave.state!.ranking!.at(-1), v.you);
      assert.equal(gave.reward, null);
    });

    it("phòng công khai hiện trong danh sách tới khi đủ ghế; phòng khóa thì không", async () => {
      const h = harness(await make());
      ok(await dtkHost("x", { element: "hoa" }, h.deps()));
      const room = ok(await dtkHost("a", { element: "hoa", access: "public" }, h.deps()));
      ok(await dtkAddBot("a", room.id, "tranLam", h.deps()));
      assert.deepEqual((await dtkRooms("b", h.deps())).map((r) => [r.id, r.seats, r.bots]), [[room.id, [2, 4], 1]]);
      ok(await dtkEnter("b", room.id, { element: "kim" }, h.deps()));
      ok(await dtkEnter("c", room.id, { element: "kim" }, h.deps()));
      assert.deepEqual(await dtkRooms("d", h.deps()), []);
      assert.deepEqual(await dtkEnter("d", room.id, { element: "kim" }, h.deps()), { ok: false, error: "full" });
    });

    it("Tìm trận: đủ bốn người thì khai cuộc; quá giờ thì máy lấp ghế; người mở rời thì người sau giữ phòng", async () => {
      const h = harness(await make());
      const a = ok(await dtkFind("a", { element: "hoa" }, h.deps()));
      for (const who of ["b", "c"]) assert.equal(ok(await dtkFind(who, { element: "kim" }, h.deps())).id, a.id);
      const full = ok(await dtkFind("d", { element: "kim" }, h.deps()));
      assert.equal(full.status, "playing");
      assert.equal(full.seats.filter((s) => s.human).length, 4);

      const e = ok(await dtkFind("e", { element: "hoa" }, h.deps()));
      ok(await dtkFind("f", { element: "kim" }, h.deps()));
      ok(await dtkResign("e", e.id, h.deps()));
      const kept = ok(await dtkGet("f", e.id, h.deps()));
      assert.equal(kept.status, "waiting");
      assert.equal(kept.host, true);
      h.tick(QUICK_BOT_AFTER_MS);
      const bots = ok(await dtkGet("f", e.id, h.deps()));
      assert.equal(bots.status, "playing");
      assert.equal(bots.seats.length, 4);
      assert.equal(bots.seats.filter((s) => s.human).length, 1);
      assert.equal(new Set(bots.seats.map((s) => s.color)).size, 4);
      assert.equal(bots.turnLeftMs, DTK_TURN_MS, "giờ chỉ chạy sau khi diễn xong bảng thứ tự và lượt của máy");
    });
  });
}
