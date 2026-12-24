import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  act, autoProgress, buildCompanion, combinePierce, companionById, createBattle, defenseMultiplier, EXTRA_STATS, HERO_STATS, LEADER_PROFESSIONS,
  mainCharacter, PLAYABLE_COMPANIONS, PROFESSION_STATS, specialById, SPECIAL_COMPANIONS,
  type BattleEvent, type BattleState, type ExtraStats, type FighterConfig,
} from "../../../src/core";

const unit = (id: string, extra: Partial<FighterConfig> = {}): FighterConfig => ({
  id, name: id, profession: "tuongSi", element: "kim", maxHp: 2000, atk: 100, def: 100, skills: [], ...extra,
});
function setup(extras: Partial<ExtraStats> | undefined, skill: string, foe: Partial<FighterConfig> = {}, seed = 7): BattleState {
  const s = createBattle({
    sides: [
      { fighters: [unit("a", { skills: [skill], ...(extras && { extras }) }), unit("b")], leader: 0, food: 60 },
      { fighters: [unit("c", foe), unit("d", foe)], leader: 0, food: 60 },
    ],
    seed, timer: false, audit: true, firstSide: 0,
  }).state;
  s.sides[0].fighters[0]!.energy = 100;
  return s;
}
function cast(s: BattleState, skill: string, target = 0) {
  const r = act(s, { type: "skill", skill, target });
  assert.ok(r.ok, `${skill}: ${r.ok ? "" : r.error}`);
  return r;
}
const hit = (events: readonly BattleEvent[]) => events.find((e) => e.type === "damage" && e.side === 1) as Extract<BattleEvent, { type: "damage" }>;

describe("bốn chỉ số riêng trong trận", () => {
  it("Xuyên giáp bỏ qua một phần Thủ của mục tiêu và nhân dồn với phần xuyên khác", () => {
    const plain = hit(cast(setup(undefined, "role_tramKich"), "role_tramKich").events).amount;
    const pierced = hit(cast(setup({ pierce: 0.5 }, "role_tramKich"), "role_tramKich").events).amount;
    assert.ok(Math.abs(pierced / plain - defenseMultiplier(100, 0.5) / defenseMultiplier(100)) < 0.02, `${plain} -> ${pierced}`);
    assert.ok(Math.abs(combinePierce(0.2, 0.25) - 0.4) < 1e-9);
    assert.equal(combinePierce(), 0);
  });

  it("Hút máu hồi theo sát thương vừa gây, không vượt máu tối đa", () => {
    const s = setup({ lifesteal: 0.5 }, "role_tramKich");
    s.sides[0].fighters[0]!.hp = 1000;
    const r = cast(s, "role_tramKich");
    assert.equal(r.state.sides[0].fighters[0]!.hp, 1000 + Math.round(hit(r.events).amount * 0.5));
    const full = cast(setup({ lifesteal: 0.5 }, "role_tramKich"), "role_tramKich");
    assert.equal(full.state.sides[0].fighters[0]!.hp, 2000);
  });

  it("Sức hồi phục của người ra chiêu tăng lượng máu hồi cho đồng đội", () => {
    const healed = (extras?: Partial<ExtraStats>) => {
      const s = setup(extras, "camLoHoiXuan");
      s.sides[0].fighters[1]!.hp = 500;
      return cast(s, "camLoHoiXuan").state.sides[0].fighters[1]!.hp - 500;
    };
    const base = healed();
    assert.ok(base > 0);
    assert.equal(healed({ healing: 0.5 }), Math.round(base * 1.5));
  });

  it("Kháng khống chế gạt Đóng băng: 100% luôn gạt và báo sự kiện, không có chỉ số thì dính như cũ", () => {
    const skill = "bangHaPhongToa";
    let frozen = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const open = cast(setup(undefined, skill, {}, seed), skill);
      frozen += open.state.sides[1].fighters.filter((f) => f.effects.some((e) => e.kind === "freeze")).length;
      assert.ok(!open.events.some((e) => e.type === "resist"));
      const guarded = cast(setup(undefined, skill, { extras: { tenacity: 1 } }, seed), skill);
      assert.ok(!guarded.state.sides[1].fighters.some((f) => f.effects.some((e) => e.kind === "freeze")));
      if (frozen > 0 && open.events.some((e) => e.type === "effect" && e.effect === "freeze")) assert.ok(guarded.events.some((e) => e.type === "resist" && e.effect === "freeze"));
    }
    assert.ok(frozen > 0);
  });

  it("chỉ số bằng 0 cho đúng kết quả của trận không có chỉ số, kể cả luồng ngẫu nhiên (trận lưu cũ chạy tiếp như trước)", () => {
    const zero = { pierce: 0, lifesteal: 0, healing: 0, tenacity: 0 };
    for (const skill of ["role_tramKich", "camLoHoiXuan", "bangHaPhongToa"]) {
      const a = cast(setup(undefined, skill, {}, 11), skill);
      const b = cast(setup(zero, skill, { extras: zero }, 11), skill);
      assert.deepEqual(b.events, a.events);
      assert.deepEqual(b.state.board, a.state.board);
    }
  });
});

describe("bộ chỉ số của từng tướng", () => {
  const key = (f: FighterConfig) => JSON.stringify([f.maxHp, f.atk, f.def, f.extras]);

  it("mỗi tướng cùng nghề một bộ khác nhau, có từ một tới ba chỉ số riêng trong khoảng cho phép", () => {
    const seen = new Map<string, string>();
    for (const c of PLAYABLE_COMPANIONS) {
      const k = `${c.profession} ${key(c)}`;
      assert.ok(!seen.has(k), `${c.name} trùng bộ với ${seen.get(k)}`);
      seen.set(k, c.name);
      const own = EXTRA_STATS.filter((s) => (c.extras?.[s] ?? 0) > 0);
      assert.ok(own.length >= 1 && own.length <= 3, `${c.name}: ${own.length} chỉ số riêng`);
      for (const s of own) assert.ok(c.extras![s]! <= { pierce: 0.4, lifesteal: 0.15, healing: 0.5, tenacity: 0.6 }[s], `${c.name}: ${s}`);
    }
    // Bảng không có dòng thừa: mọi mã đều là một tướng đang có.
    for (const id of Object.keys(HERO_STATS)) assert.ok(companionById(id) ?? specialById(id), id);
  });

  it("Máu, Công quanh mốc của nghề: Máu lệch tối đa 20%, Công 12%", () => {
    for (const c of PLAYABLE_COMPANIONS) {
      const role = PROFESSION_STATS[c.profession];
      assert.ok(Math.abs(c.maxHp / role.maxHp - 1) <= 0.2, `${c.name}: Máu ${c.maxHp}`);
      assert.ok(Math.abs(c.atk / role.atk - 1) <= 0.12, `${c.name}: Công ${c.atk}`);
    }
  });

  it("lên cấp chỉ tăng Máu, Công, Thủ; chỉ số riêng giữ nguyên", () => {
    for (const c of PLAYABLE_COMPANIONS) {
      const f = buildCompanion(c, autoProgress(30, null));
      assert.equal(f.maxHp, Math.round(c.maxHp * 1.87));
      assert.deepEqual(f.extras, c.extras);
    }
    for (const p of LEADER_PROFESSIONS) assert.deepEqual(mainCharacter("moc", p).extras, PROFESSION_STATS[p].extras);
  });

  it("bảng trong tài liệu khớp với code", () => {
    const doc = readFileSync("docs/03-characters/chi-so-nhan-vat.md", "utf8");
    const rows = new Map(doc.split("\n").filter((l) => l.startsWith("| ")).map((l) => l.split("|").slice(1, -1).map((c) => c.trim())).map((c) => [c[0]!, c.slice(2)]));
    for (const c of [...PLAYABLE_COMPANIONS, ...SPECIAL_COMPANIONS]) {
      const expected = [c.maxHp, c.atk, c.def, ...EXTRA_STATS.map((s) => Math.round((c.extras?.[s] ?? 0) * 100))];
      assert.deepEqual(rows.get(c.name)?.map((x) => parseInt(x || "0", 10)), expected, c.name);
    }
  });
});
