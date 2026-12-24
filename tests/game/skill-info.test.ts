import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { type BattleEvent, characterSkills, ELEMENTS, PASSIVE, PROFESSIONS, scaleSkill, SKILL_MAX_LEVEL } from "../../src/core";
import { extraRows, passiveText, skillLevelTable, skillStepTexts } from "../../src/app/game/battle/labels";
import { floatsFor } from "../../src/app/game/battle/floats";

describe("mô tả kỹ năng trang giới thiệu", () => {
  it("bảng cấp khớp scaleSkill cho mọi kỹ năng của nhân vật chính", () => {
    for (const p of PROFESSIONS) for (const e of ELEMENTS) for (const def of characterSkills(p, e)) {
      const table = skillLevelTable(def);
      assert.equal(table[0]!.label, "Năng lượng");
      assert.deepEqual(table[0]!.values, Array.from({ length: SKILL_MAX_LEVEL }, (_, i) => String(scaleSkill(def, i + 1).cost)));
      for (const row of table) assert.equal(row.values.length, SKILL_MAX_LEVEL);
      assert.equal(skillStepTexts(def).length, def.steps.length);
    }
  });

  it("sát thương tăng theo cấp", () => {
    const def = characterSkills("tuongSi", "kim").find((d) => d.steps.some((s) => s.type === "damage"))!;
    const row = skillLevelTable(def).find((r) => r.label.startsWith("Sát thương"))!;
    assert.notEqual(row.values[0], row.values.at(-1));
  });

  it("bị động Nộ đọc số từ core", () => {
    assert.match(passiveText("hoa"), new RegExp(`\\+${Math.round(PASSIVE.hoaDamage * 100)}%`));
    for (const e of ELEMENTS) assert.ok(passiveText(e).length > 20);
  });
});

describe("điều kiện kích hoạt bị động", () => {
  it("mọi bị động phối hợp/truy kích và bị động Nộ đều có điều kiện", async () => {
    const { COMBO_PASSIVES, CHASE_PASSIVES, RAGE_MAX, RAGE_PER_DRUM } = await import("../../src/core");
    const { chaseTriggerText, comboTriggerText, rageTriggerText } = await import("../../src/app/game/battle/labels");
    for (const p of Object.values(COMBO_PASSIVES)) assert.equal(comboTriggerText(p).length, 3);
    for (const p of Object.values(CHASE_PASSIVES)) assert.equal(chaseTriggerText(p).length, 2);
    const rage = rageTriggerText().join(" ");
    assert.ok(rage.includes(`+${RAGE_PER_DRUM}`) && rage.includes(String(RAGE_MAX)));
  });
});

describe("chỉ số riêng và số sát thương của chiêu", () => {
  it("biết Công thì ghi thêm số sát thương, không biết thì chỉ ghi phần trăm", () => {
    const def = characterSkills("tuongSi", "kim").find((d) => d.steps[0]!.type === "damage")!;
    const step = def.steps[0]!;
    assert.ok(step.type === "damage");
    assert.ok(skillStepTexts(def, 200)[0]!.includes(`Công (${Math.round(step.atk * 200)})`));
    assert.ok(!skillStepTexts(def)[0]!.includes("Công ("));
  });

  it("chỉ liệt kê chỉ số riêng tướng thật sự có", () => {
    assert.deepEqual(extraRows({ extras: { healing: 0.25, pierce: 0.1, lifesteal: 0 } }).map((r) => `${r.name} ${r.text}`), ["Xuyên giáp 10%", "Sức hồi phục +25%"]);
    assert.deepEqual(extraRows({}), []);
  });

  it("bộ trang bị kích hoạt thì hiện tên bộ trên thẻ", () => {
    assert.deepEqual(floatsFor([{ type: "gearSet", side: 0, fighter: 1, set: "hoaLu" }], () => 1).map((f) => f.text), ["Bộ Hoa Lư"]);
  });

  it("gạt được khống chế thì hiện chữ Kháng trên thẻ", () => {
    const event: BattleEvent = { type: "resist", side: 1, fighter: 2, effect: "freeze" };
    const floats = floatsFor([event], () => 1);
    assert.equal(floats.length, 1);
    assert.equal(floats[0]!.tone, "resist");
    assert.equal(floats[0]!.text, "Kháng Đóng băng");
  });
});
