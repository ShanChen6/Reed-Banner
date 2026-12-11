import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createBattle, mainCharacter, playAiTurn, STARTER_COMPANIONS, type BattleEvent, type BattleState } from "../../src/core";
import { CUE_IDS } from "../../src/app/game/audio/cues";
import { eventFrames, bounceFrames } from "../../src/app/game/battle/animation";
import { BATTLE_PRELOAD, frameCue, soundsForEvents } from "../../src/app/game/battle/sounds";

const byId = (id: string) => STARTER_COMPANIONS.find((c) => c.id === id)!;
const known = new Set<string>(CUE_IDS);

function battle(seed: number): BattleState {
  return createBattle({
    sides: [
      { fighters: [mainCharacter("thuy"), byId("haVan"), byId("maiThanh")], leader: 0 },
      { fighters: [byId("leThach"), byId("toKim"), byId("phungPhong")], leader: 0 },
    ],
    seed,
    timer: false,
  }).state;
}

describe("âm thanh trận đánh: chỉ nhạc nền, thắng/thua, xóa ô, ra kỹ năng", () => {
  it("khung hoạt ảnh: mọi lần xóa ô (mọi cỡ, mọi tầng combo) chung một tiếng; đổi ô, đổi sai im", () => {
    assert.equal(frameCue(undefined), null);
    assert.equal(frameCue({ kind: "swap" }), null);
    assert.equal(frameCue({ kind: "bounce" }), null);
    for (const size of [3, 4, 5, 7]) for (const chain of [1, 2, 5, 9]) assert.equal(frameCue({ kind: "clear", size, chain })!.id, "battle.match");
    const s = battle(3);
    const frames = eventFrames(s.board, playAiTurn(s, "hard").events);
    assert.ok(frames.some((f) => frameCue(f.sound)?.id === "battle.match"));
    assert.equal(frameCue(bounceFrames(s.board, { row: 0, col: 0 }, { row: 0, col: 1 })[0]!.sound), null);
  });

  it("ra kỹ năng theo hệ của người thi triển, mỗi hệ một lần mỗi lô", () => {
    const s = battle(1);
    const f = s.sides[0].fighters[1]!;
    const skill: BattleEvent = { type: "skill", side: 0, fighter: 1, skill: "khongCo" };
    assert.deepEqual(soundsForEvents(s, [skill, skill]).start.map((c) => c.id), [`battle.skill.${f.element}`]);
  });

  it("chỉ kết trận có tiếng: thắng hoặc thua; đòn, hồi, hiệu ứng, gục, đợt mới đều im", () => {
    const s = battle(1);
    const events: BattleEvent[] = [
      { type: "damage", side: 1, fighter: 1, amount: 10, absorbed: 20, source: "sword" },
      { type: "heal", side: 0, fighter: 0, amount: 15 },
      { type: "effect", side: 1, fighter: 0, effect: "burn" },
      { type: "ko", side: 1, fighter: 0 },
      { type: "wave", wave: 2 },
      { type: "end", winner: 0 },
    ];
    const snd = soundsForEvents(s, events);
    assert.deepEqual(snd.start, []);
    assert.deepEqual(snd.end.map((c) => c.id), ["battle.win"]);
    assert.deepEqual(soundsForEvents(s, [{ type: "end", winner: 1 }]).end.map((c) => c.id), ["battle.lose"]);
  });

  it("chạy trận thật bằng AI: mọi cue sinh ra đều là mã đã khai báo", () => {
    for (let seed = 1; seed <= 6; seed++) {
      let s = battle(seed);
      for (let i = 0; i < 40 && s.winner === null; i++) {
        const r = playAiTurn(s, "hard");
        const snd = soundsForEvents(s, r.events);
        for (const c of [...snd.start, ...snd.end]) assert.ok(known.has(c.id), c.id);
        for (const f of eventFrames(s.board, r.events)) {
          const c = frameCue(f.sound);
          if (c) assert.ok(known.has(c.id), c.id);
        }
        s = r.state;
      }
    }
  });

  it("danh sách tải sẵn chỉ gồm cue hợp lệ", () => {
    for (const c of BATTLE_PRELOAD) assert.ok(known.has(c));
  });
});
