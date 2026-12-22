import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MODE_TEXT } from "../../src/app/game/modeInfo";
import { GUIDE_SCENES, MODE_GUIDES } from "../../src/app/game/modeGuides";

const lines = Object.entries(MODE_GUIDES).flatMap(([scene, g]) =>
  [g.goal, ...g.steps, ...(g.modes ?? []), ...g.rules, ...g.rewards, ...g.tips, ...(g.items?.notes ?? []), ...(g.items?.list.map((i) => i.text) ?? [])].map((text) => ({ scene, text })),
);

describe("Thẻ Hướng dẫn của các chế độ", () => {
  it("có đủ mười hai chế độ ở thẻ Chiến Trường, không thừa không thiếu", () => {
    assert.deepEqual([...GUIDE_SCENES].sort(), Object.keys(MODE_TEXT).sort());
    assert.deepEqual(Object.keys(MODE_GUIDES).sort(), [...GUIDE_SCENES].sort());
  });

  it("mỗi chế độ có mục tiêu, cách chơi, luật và thưởng", () => {
    for (const scene of GUIDE_SCENES) {
      const g = MODE_GUIDES[scene];
      assert.ok(g.goal.length > 20, `${scene}: mục tiêu`);
      assert.ok(g.steps.length >= 2, `${scene}: cách chơi`);
      assert.ok(g.rules.length >= 2, `${scene}: luật`);
      assert.ok(g.rewards.length >= 1, `${scene}: thưởng`);
    }
  });

  it("trò có nhiều chế độ thì tả đủ từng lối chơi, đúng tên thẻ trên màn", () => {
    const names = {
      DIEN_TRANG_KY: ["Đoạt bảo", "Thư hùng", "Thương hội"],
      VAY_THANH_KY: ["Luyện kỳ", "Đoạt bảo", "Thư hùng", "Luận kỳ"],
      TAM_QUAN_KY: ["Luyện kỳ", "Đoạt bảo", "Thư hùng", "Luận kỳ"],
      ARENA: ["Phá Doanh", "Thư Hùng 1vs1", "Thư Hùng 3vs3 xếp hạng", "Phòng 3vs3"],
      FORMATION: ["Bày trận", "Tranh kỳ"],
      TAM_TUONG_KY: ["Hợp nguyên", "Đoạt tướng"],
      KHAI_LO: ["Thường", "Cấp tốc"],
    } as const;
    for (const [scene, expected] of Object.entries(names))
      assert.deepEqual(MODE_GUIDES[scene as keyof typeof names].modes?.map((m) => m.slice(0, m.indexOf(":"))), expected, scene);
  });

  it("chế độ có đạo cụ thì Hướng dẫn có mục đạo cụ kèm icon, tên không trùng", () => {
    const withItems = {
      KHAI_LO: 7, DO_THAM: 7, SU_LO: 4, FORMATION: 2,
      // Bảy loại ô của bàn cờ trận đấu, cho mọi chế độ đánh trận.
      CAMPAIGN: 7, TRIAL: 7, DESTINY: 7, SURVIVAL: 7, DAILY: 7, ARENA: 7, EXPEDITION: 7,
    } as const;
    for (const [scene, count] of Object.entries(withItems)) {
      const items = MODE_GUIDES[scene as keyof typeof withItems].items;
      assert.ok(items, `${scene}: thiếu mục đạo cụ`);
      assert.equal(items.list.length, count, `${scene}: số đạo cụ`);
      assert.equal(new Set(items.list.map((i) => i.name)).size, count, `${scene}: tên trùng`);
      for (const i of items.list) assert.ok(i.icon, `${scene}: ${i.name} thiếu icon`);
    }
  });

  it("câu đầy đủ kết thúc bằng dấu chấm và không lặp trong cùng chế độ", () => {
    for (const { scene, text } of lines) assert.match(text, /\.$/, `${scene}: ${text.slice(0, 50)}`);
    for (const scene of GUIDE_SCENES) {
      const g = MODE_GUIDES[scene];
      const all = [g.goal, ...g.steps, ...(g.modes ?? []), ...g.rules, ...g.rewards, ...g.tips];
      assert.equal(new Set(all).size, all.length, `${scene}: câu lặp`);
    }
  });

  it("văn phong: gọi người chơi là bạn, không dùng chữ Anh và ký tự ba chấm rời", () => {
    for (const { scene, text } of lines) {
      assert.doesNotMatch(text, /người chơi/i, `${scene}: ${text.slice(0, 50)}`);
      assert.doesNotMatch(text, /(?<![\p{L}\d])(offline|online|server|HP|ATK|DEF|Tianwu|boss)(?![\p{L}\d])/iu, `${scene}: ${text.slice(0, 50)}`);
      assert.doesNotMatch(text, /\.\.\.|"/, `${scene}: ${text.slice(0, 50)}`);
    }
  });
});
