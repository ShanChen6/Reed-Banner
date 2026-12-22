import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { APTITUDES, aptitudesOf, LEADER_PROFESSIONS, ELEMENTS, mainCharacter, PLAYABLE_COMPANIONS } from "../../src/core";

const of = (profession: string) => PLAYABLE_COMPANIONS.filter((c) => c.profession === profession).map((c) => aptitudesOf(c));
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;

describe("Tố chất tướng cho biểu đồ mạng nhện", () => {
  it("mọi tướng, kể cả Đinh Bộ Lĩnh ở mọi hệ nghề, có đủ sáu trục từ 20 tới 100", () => {
    const all = [...PLAYABLE_COMPANIONS, ...LEADER_PROFESSIONS.flatMap((p) => ELEMENTS.map((e) => mainCharacter(e, p)))];
    for (const c of all) {
      const apt = aptitudesOf(c);
      for (const axis of APTITUDES) assert.ok(apt[axis] >= 20 && apt[axis] <= 100, `${c.name}: ${axis} = ${apt[axis]}`);
    }
  });

  it("đúng vai nghề: Y sư hồi phục nhất, Mưu sĩ khống chế nhất, Binh lính thủ nhất, Sát thủ công nhất", () => {
    const best = (axis: (typeof APTITUDES)[number], profession: string) => {
      const top = mean(of(profession).map((a) => a[axis]));
      for (const other of new Set(PLAYABLE_COMPANIONS.map((c) => c.profession)))
        if (other !== profession) assert.ok(top >= mean(of(other).map((a) => a[axis])), `${axis}: ${profession} thua ${other}`);
    };
    best("sustain", "ySu");
    best("control", "muuSi");
    best("def", "binhLinh");
    best("atk", "satThu");
  });
});
