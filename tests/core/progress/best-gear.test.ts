import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyProfileAction, bestGearChanges, createRng, ELEMENTS, gearScore, GEAR_SETS, GEAR_SLOTS, loadoutOf, MAIN_ID, mainCharacter, newProfile, parseProfileAction, wearerOf,
  type GearItem, type Profile, type Tier,
} from "../../../src/core";

const item = (id: string, extra: Partial<GearItem> = {}): GearItem => ({ id, slot: "dinhMao", element: "moc", tier: 1, set: "coLau", ...extra });
const withBag = (bag: GearItem[]): Profile => ({ ...newProfile(), element: "moc", profession: "tuongSi", bag });
function best(p: Profile, character = MAIN_ID): Profile {
  const r = applyProfileAction(p, { type: "equipBest", character });
  assert.ok(r.ok);
  return r.profile;
}
const slotIds = (p: Profile, c = MAIN_ID) => Object.values(loadoutOf(p, c).slots).map((it) => it.id).sort();

describe("Mặc đồ tốt nhất", () => {
  it("chọn món mạnh nhất theo hệ người mặc và cấp cường hóa, vũ khí đúng nghề", () => {
    const p = best(withBag([
      item("yeu"), item("khacHe", { tier: 3, element: "kim" }), item("cungHe", { tier: 3 }), item("cuongHoa", { tier: 3, enhance: 5 }),
      item("kiem", { slot: "vuKhi", profession: "tuongSi" }), item("truong", { slot: "vuKhi", profession: "phapSu", tier: 5 }),
    ]));
    assert.deepEqual(slotIds(p), ["cuongHoa"]);
    assert.equal(loadoutOf(p, MAIN_ID).weapons.tuongSi?.id, "kiem");
    assert.equal(loadoutOf(p, MAIN_ID).weapons.phapSu, undefined);
    assert.deepEqual(bestGearChanges(p, MAIN_ID), []);
  });

  it("không lấy đồ của người khác", () => {
    let p = withBag([item("tot", { tier: 5 }), item("thuong")]);
    const ally = p.team[0]!;
    const r = applyProfileAction(p, { type: "equip", character: ally, item: "tot" });
    assert.ok(r.ok);
    p = best(r.profile);
    assert.equal(wearerOf(p, "tot"), ally);
    assert.deepEqual(slotIds(p), ["thuong"]);
  });

  it("giữ đủ bộ khi thưởng bộ lợi hơn một món lẻ nhỉnh hơn", () => {
    const set = GEAR_SLOTS.map((slot) => item(`b-${slot}`, { slot, tier: 3, ...(slot === "vuKhi" ? { profession: "tuongSi" as const } : {}) }));
    const p = best(withBag([...set, item("le", { slot: "hoPhu", tier: 4, set: "dongCo", element: "loi" })]));
    assert.equal(slotIds(p).filter((id) => id.startsWith("b-")).length, 8);
  });

  it("kho 200 món ngẫu nhiên: không thua đồ đang mặc, đổi thêm một món nào cũng không hơn, chạy nhanh", () => {
    const base = { ...mainCharacter("moc") };
    for (let seed = 1; seed <= 5; seed++) {
      const rng = createRng(seed);
      const bag = Array.from({ length: 200 }, (_, i) => {
        const slot = GEAR_SLOTS[rng.int(0, 8)]!;
        return item(`g${i}`, {
          slot, element: ELEMENTS[rng.int(0, 6)]!, tier: rng.int(1, 5) as Tier, set: GEAR_SETS[rng.int(0, 2)]!.id,
          ...(slot === "vuKhi" ? { profession: "tuongSi" as const } : {}),
        });
      });
      const began = performance.now();
      const p = best(withBag(bag));
      assert.ok(performance.now() - began < 1500);
      const score = gearScore(base, loadoutOf(p, MAIN_ID));
      assert.ok(score > gearScore(base, loadoutOf(withBag(bag), MAIN_ID)));
      for (const it of bag) {
        const r = applyProfileAction(p, { type: "equip", character: MAIN_ID, item: it.id });
        assert.ok(r.ok);
        assert.ok(gearScore(base, loadoutOf(r.profile, MAIN_ID)) <= score + 0.02);
      }
    }
  });

  it("chưa có tướng thì từ chối; đọc được thao tác từ dữ liệu gửi lên", () => {
    assert.deepEqual(applyProfileAction(newProfile(), { type: "equipBest", character: "vuLoi" }), { ok: false, error: "notOwned" });
    assert.deepEqual(parseProfileAction({ type: "equipBest", character: MAIN_ID }), { type: "equipBest", character: MAIN_ID });
    assert.equal(parseProfileAction({ type: "equipBest" }), null);
  });
});
