import assert from "node:assert/strict";
import { test } from "node:test";
import { aptitudesOf, PLAYABLE_COMPANIONS } from "@/core";
import { heroSummary } from "@/app/game/profile/heroTraits";

test("câu tả tướng nêu hai điểm mạnh, điểm yếu và việc hợp làm", () => {
  assert.equal(
    heroSummary({ hp: 25, def: 30, sustain: 50, control: 20, strike: 80, atk: 100 }),
    "Công cao, sát chiêu mạnh nhưng ít khống chế. Hợp làm mũi đánh chính, cần đồng đội che.",
  );
  assert.equal(heroSummary({ hp: 90, def: 50, sustain: 50, control: 45, strike: 45, atk: 45 }), "Máu dày. Hợp đứng chắn cho đồng đội.");
});

test("mọi tướng có câu tả gọn một dòng, và các tướng không cùng một câu", () => {
  const lines = PLAYABLE_COMPANIONS.map((c) => heroSummary(aptitudesOf(c)));
  for (const l of lines) assert.ok(l.length > 15 && l.length < 120, l);
  assert.ok(new Set(lines).size >= 10, `chỉ có ${new Set(lines).size} câu khác nhau`);
});
