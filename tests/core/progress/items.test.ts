import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyProfileAction,
  ENHANCE_MAX,
  enhanceBonus,
  enhanceCostTo,
  itemStat,
  newProfile,
  parseProfile,
  parseProfileAction,
  progressOf,
  SHOP_ITEM_PRICE,
  XP_BOOK_XP,
  type GearItem,
  type Profile,
} from "../../../src/core";
import { buildCatalog, newTtkAccount, PACK_1, TTK_MAX_TICKETS } from "../../../src/core/tam-tuong-ky";

const item: GearItem = { id: "g1", slot: "dinhMao", element: "moc", tier: 2, set: "coLau" };
const ok = (r: ReturnType<typeof applyProfileAction>): Profile => {
  assert.ok(r.ok, r.ok ? "" : r.error);
  return r.profile;
};

describe("cường hóa trang bị", () => {
  it("mỗi cấp +4% chỉ số riêng của món, mốc +5 và +10 thưởng thêm, giá tăng dần, tối đa +10", () => {
    let p: Profile = { ...newProfile(), gold: 10_000, stones: 60, bag: [item], nextItemId: 2 };
    for (let lv = 0; lv < ENHANCE_MAX; lv++) {
      assert.deepEqual(enhanceCostTo({ tier: 2, enhance: lv }, lv + 1), { stones: lv + 1, gold: 20 * (lv + 1) * 2 });
      p = ok(applyProfileAction(p, { type: "enhance", item: "g1" }));
    }
    assert.equal(p.bag[0]!.enhance, 10);
    assert.equal(p.stones, 60 - 55);
    assert.equal(p.gold, 10_000 - 20 * 55 * 2);
    for (const [level, bonus] of [[0, 0], [4, 0.16], [5, 0.3], [9, 0.46], [10, 0.7]] as const) assert.ok(Math.abs(enhanceBonus(level) - bonus) < 1e-9, `+${level}`);
    const cam: GearItem = { ...item, tier: 5 };
    assert.equal(itemStat({ ...cam, enhance: 10 }, "moc"), Math.round(itemStat(cam, "moc") * 1.7));
    assert.deepEqual(applyProfileAction(p, { type: "enhance", item: "g1" }), { ok: false, error: "maxEnhance" });
    // Lưu rồi đọc lại giữ cấp cường hóa.
    assert.equal(parseProfile(JSON.parse(JSON.stringify(p))).bag[0]!.enhance, 10);
  });

  it("lên thẳng mốc trả bằng tổng từng cấp; thiếu một phần thì không lên cấp nào; đích sai thì từ chối", () => {
    const p: Profile = { ...newProfile(), gold: 10_000, stones: 15, bag: [item], nextItemId: 2 };
    const five = ok(applyProfileAction(p, parseProfileAction({ type: "enhance", item: "g1", to: 5 })!));
    assert.equal(five.bag[0]!.enhance, 5);
    assert.equal(five.stones, 0);
    assert.equal(five.gold, 10_000 - 20 * 15 * 2);
    assert.deepEqual(applyProfileAction({ ...p, stones: 14 }, { type: "enhance", item: "g1", to: 5 }), { ok: false, error: "notEnoughStones" });
    for (const to of [0, 5, 11]) assert.deepEqual(applyProfileAction({ ...five, stones: 99 }, { type: "enhance", item: "g1", to }), { ok: false, error: "invalidItem" });
    for (const to of [1.5, "6", null]) assert.equal(parseProfileAction({ type: "enhance", item: "g1", to }), null);
  });

  it("ghép: món chính giữ cấp, hai món phụ trả lại một nửa số đá đã dùng", () => {
    const bag: GearItem[] = [{ ...item, enhance: 3 }, { ...item, id: "g2", enhance: 5 }, { ...item, id: "g3", enhance: 1 }];
    const p: Profile = { ...newProfile(), gold: 1000, stones: 2, bag, nextItemId: 4 };
    const merged = ok(applyProfileAction(p, { type: "merge", items: ["g1", "g2", "g3"], main: 0 }));
    // +5 đã tốn 15 đá, trả 8; +1 tốn 1 đá, trả 1.
    assert.equal(merged.stones, 2 + 8 + 1);
    assert.equal(merged.bag.length, 1);
    assert.equal(merged.bag[0]!.enhance, 3);
    assert.equal(merged.bag[0]!.tier, 3);
    const plain = ok(applyProfileAction({ ...p, bag: bag.map((it) => ({ ...it, enhance: undefined })) }, { type: "merge", items: ["g1", "g2", "g3"], main: 0 }));
    assert.equal(plain.stones, 2);
  });

  it("thiếu đá thì báo lỗi, không trừ gì", () => {
    const p: Profile = { ...newProfile(), gold: 10_000, stones: 0, bag: [item], nextItemId: 2 };
    assert.deepEqual(applyProfileAction(p, { type: "enhance", item: "g1" }), { ok: false, error: "notEnoughStones" });
  });

  it("cấp cường hóa hỏng khi đọc lại thì bỏ món", () => {
    const p = parseProfile({ ...newProfile(), bag: [{ ...item, enhance: 11 }] });
    assert.equal(p.bag.length, 0);
  });
});

describe("vật phẩm Cửa Hàng", () => {
  it("mua Đá Cường Hóa và sách kinh nghiệm bằng vàng", () => {
    let p: Profile = { ...newProfile(), gold: 1000 };
    p = ok(applyProfileAction(p, { type: "buyItem", item: "stone", amount: 2 }));
    p = ok(applyProfileAction(p, { type: "buyItem", item: "xpBook", amount: 3 }));
    assert.equal(p.stones, 2);
    assert.equal(p.xpBooks, 3);
    assert.equal(p.gold, 1000 - 2 * SHOP_ITEM_PRICE.stone - 3 * SHOP_ITEM_PRICE.xpBook);
    assert.deepEqual(applyProfileAction(p, { type: "buyItem", item: "stone", amount: 999 }), { ok: false, error: "stackFull" });
    assert.equal(parseProfileAction({ type: "buyItem", item: "vang", amount: 1 }), null);
  });

  it("mua phiếu Tầm Tướng Ký: chỉ khi đã vào chế độ, trừ vàng, không vượt trần", () => {
    const buy = (amount: number) => parseProfileAction({ type: "buyItem", item: "ttkTicket", amount })!;
    const price = SHOP_ITEM_PRICE.ttkTicket;
    assert.deepEqual(applyProfileAction({ ...newProfile(), gold: 10_000 }, buy(1)), { ok: false, error: "invalidItem" });
    const entered: Profile = { ...newProfile(), gold: 5 * price, tamTuongKy: { ...newTtkAccount(buildCatalog(PACK_1)), tickets: TTK_MAX_TICKETS - 5 } };
    assert.deepEqual(applyProfileAction(entered, buy(6)), { ok: false, error: "stackFull" });
    assert.deepEqual(applyProfileAction({ ...entered, gold: price - 1 }, buy(1)), { ok: false, error: "notEnoughGold" });
    const p = ok(applyProfileAction(entered, buy(5)));
    assert.equal(p.gold, 0);
    assert.equal(p.tamTuongKy?.tickets, TTK_MAX_TICKETS);
  });

  it("dùng sách cộng kinh nghiệm cho tướng đã có, hết sách thì bỏ trường", () => {
    let p: Profile = { ...newProfile(), xpBooks: 2 };
    const before = progressOf(p, "haVan").xp;
    p = ok(applyProfileAction(p, { type: "useXpBook", character: "haVan", amount: 2 }));
    assert.equal(progressOf(p, "haVan").xp, before + 2 * XP_BOOK_XP);
    assert.ok(progressOf(p, "haVan").level > 1);
    assert.equal(p.xpBooks, undefined);
    assert.deepEqual(applyProfileAction(p, { type: "useXpBook", character: "haVan", amount: 1 }), { ok: false, error: "noBooks" });
    assert.deepEqual(applyProfileAction({ ...p, xpBooks: 1 }, { type: "useXpBook", character: "leHoan", amount: 1 }), { ok: false, error: "notOwned" });
  });
});
