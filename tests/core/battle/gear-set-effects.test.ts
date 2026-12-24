import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  act, arenaTeam, createBattle, GEAR_SET_EFFECT, GEAR_SET_EFFECT_IDS, GEAR_SETS, mainCharacter, newProfile, playAiTurn, presetLoadout, withGear,
  type BattleEvent, type BattleState, type FighterConfig, type GearItem, type GearSetPower,
} from "../../../src/core";
import { parseFighterConfig, sameFighterConfig } from "../../../src/core/survival/serialize";

const unit = (id: string, extra: Partial<FighterConfig> = {}): FighterConfig => ({
  id, name: id, profession: "tuongSi", element: "kim", maxHp: 1000, atk: 100, def: 0, skills: ["role_tramKich"], ...extra,
});
const start = (own: GearSetPower | undefined, foe?: GearSetPower, seed = 7) =>
  createBattle({
    sides: [
      { fighters: [unit("a", own && { gearSet: own }), unit("b")], leader: 0, food: 60 },
      { fighters: [unit("c", foe && { gearSet: foe }), unit("d")], leader: 0, food: 60 },
    ],
    seed, timer: false, firstSide: 0,
  });
const strike = (s: BattleState) => {
  s.sides[0].fighters[0]!.energy = 100;
  const r = act(s, { type: "skill", skill: "role_tramKich", target: 0 });
  assert.ok(r.ok);
  return r;
};
const fired = (events: readonly BattleEvent[], set: string) => events.filter((e) => e.type === "gearSet" && e.set === set).length;
const shieldOf = (s: BattleState, side: 0 | 1) => s.sides[side].fighters[0]!.effects.find((e) => e.kind === "shield")?.value ?? 0;

describe("hiệu ứng bộ trang bị trong trận", () => {
  it("mỗi bộ trong danh sách có đúng một hiệu ứng; đủ mốc thì vào cấu hình, thiếu mốc thì không", () => {
    assert.deepEqual([...GEAR_SET_EFFECT_IDS].sort(), GEAR_SETS.map((s) => s.id).sort());
    const base = mainCharacter("moc");
    assert.deepEqual(withGear(base, presetLoadout("moc", "tuongSi", 3, "hoaLu")).gearSet, { id: "hoaLu", pieces: 9 });
    const noWeapon = { ...presetLoadout("moc", "tuongSi", 3, "hoaLu"), weapons: {} };
    assert.deepEqual(withGear(base, noWeapon).gearSet, { id: "hoaLu", pieces: 6 });
    assert.equal(withGear(base, presetLoadout("moc", "tuongSi", 3, null)).gearSet, undefined);
  });

  it("Hoa Lư: Khiên lúc vào trận, và đủ 9 món thì một lần nữa khi máu xuống thấp", () => {
    const open = start(undefined, { id: "hoaLu", pieces: 6 });
    assert.equal(shieldOf(open.state, 1), Math.round(1000 * GEAR_SET_EFFECT.hoaLuOpenShield));
    assert.equal(fired(open.events, "hoaLu"), 1);

    const guard = (pieces: 6 | 9) => {
      const s = start(undefined, { id: "hoaLu", pieces }).state;
      const f = s.sides[1].fighters[0]!;
      f.effects = [];
      f.hp = 450;
      return strike(s);
    };
    const nine = guard(9);
    assert.equal(fired(nine.events, "hoaLu"), 1);
    assert.equal(shieldOf(nine.state, 1), Math.round(1000 * GEAR_SET_EFFECT.hoaLuGuardShield));
    assert.equal(fired(guard(6).events, "hoaLu"), 0);

    const again = structuredClone(nine.state);
    again.sides[1].fighters[0]!.effects = [];
    again.turn.skillUsed = false;
    assert.equal(fired(strike(again).events, "hoaLu"), 0);
  });

  it("Cờ Lau 9 món: hạ một đối thủ thì cả đội nhận năng lượng", () => {
    const kill = (own?: GearSetPower) => {
      const s = start(own).state;
      s.sides[1].fighters[0]!.hp = 1;
      return strike(s);
    };
    const ally = (r: ReturnType<typeof kill>) => r.state.sides[0].fighters[1]!.energy;
    assert.equal(ally(kill({ id: "coLau", pieces: 9 })) - ally(kill()), GEAR_SET_EFFECT.coLauKoEnergy);
    assert.equal(ally(kill({ id: "coLau", pieces: 6 })), ally(kill()));
  });

  /** Chơi hết trận bằng AI, gom mọi sự kiện. */
  const playOut = (own?: GearSetPower, seed = 3) => {
    let { state, events } = start(own, undefined, seed);
    const all: BattleEvent[] = [];
    for (let i = 0; i < 200; i++) {
      all.push(...events);
      if (state.winner !== null) break;
      const r = playAiTurn(state, "normal");
      state = r.state;
      events = [...r.events];
    }
    return all;
  };

  it("Cờ Lau 6 món: đổi ô ăn nối thì thêm năng lượng, mỗi lần đổi ô một lần", () => {
    const events = playOut({ id: "coLau", pieces: 6 });
    assert.ok(fired(events, "coLau") > 0);
    events.forEach((e, i) => {
      if (e.type !== "gearSet") return;
      const next = events[i + 1]!;
      // Đang đầy năng lượng thì không có sự kiện cộng theo sau.
      if (next.type === "energy") assert.ok(next.fighter === e.fighter && next.amount > 0 && next.amount <= GEAR_SET_EFFECT.coLauCascadeEnergy);
    });
  });

  it("Đồng Cổ: vang trống ở lượt ra tay chẵn, không tính lượt thêm; đủ 9 món thì cả đội tăng Công", () => {
    for (const pieces of [6, 9] as const) {
      const events = playOut({ id: "dongCo", pieces });
      let turns = 0;
      let beats = 0;
      events.forEach((e, i) => {
        if (e.type === "turnStart" && !e.extra && e.side === 0 && e.actor === 0) {
          turns++;
          const next = events[i + 1];
          assert.equal(next?.type === "gearSet" && next.set === "dongCo", turns % GEAR_SET_EFFECT.dongCoEvery === 0);
        }
        if (e.type === "gearSet") {
          beats++;
          const second = events[i + 2];
          assert.equal(second?.type === "effect" && second.effect === "atkUp" && second.fighter === 1, pieces === 9);
        }
      });
      assert.ok(beats > 0);
    }
  });

  it("không có bộ thì trận không phát sự kiện nào của bộ", () => {
    assert.ok(!playOut().some((e) => e.type === "gearSet"));
  });

  it("Quần Hùng có trần trang bị nên không mang hiệu ứng bộ", () => {
    const loadout = presetLoadout("moc", "tuongSi", 5, "dongCo");
    const bag: GearItem[] = [...Object.values(loadout.weapons), ...Object.values(loadout.slots)];
    const profile = {
      ...newProfile(), element: "moc" as const, profession: "tuongSi" as const, bag,
      loadouts: { dinhBoLinh: { weapons: { tuongSi: loadout.weapons.tuongSi!.id }, slots: Object.fromEntries(Object.entries(loadout.slots).map(([k, v]) => [k, v.id])) } },
    };
    assert.ok(arenaTeam(profile, profile.team).every((f) => !("gearSet" in f)));
  });

  it("Trấn Ải đọc lại được bộ đã lưu và từ chối dữ liệu lạ", () => {
    const config = unit("a", { gearSet: { id: "coLau", pieces: 9 } });
    assert.deepEqual(parseFighterConfig(config)?.gearSet, config.gearSet);
    assert.ok(!sameFighterConfig(config, unit("a")));
    assert.equal(parseFighterConfig({ ...config, gearSet: { id: "la", pieces: 9 } }), null);
    assert.equal(parseFighterConfig({ ...config, gearSet: { id: "coLau", pieces: 7 } }), null);
  });
});
