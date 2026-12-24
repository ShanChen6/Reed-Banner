// Đột phá sau cấp tối đa: giá, thưởng, chỉ số, thao tác hồ sơ và phần không tính ở Quần Hùng.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addXp,
  applyProfileAction,
  arenaTeam,
  autoProgress,
  BREAKTHROUGH_MAX,
  BREAKTHROUGH_POINTS,
  BREAKTHROUGH_XP,
  breakThrough,
  breakthroughOf,
  breakthroughTotalXp,
  breakthroughXp,
  buildMain,
  growthPlans,
  mainCharacter,
  MAX_LEVEL,
  newProfile,
  nextGrowth,
  parseProfile,
  parseProfileAction,
  profileTeam,
  progressOf,
  SKILL_MAX_LEVEL,
  STAT_GROWTH,
  totalXpFor,
  UPGRADE_COST,
  XP_BOOK_XP,
  type CharacterProgress,
  type Profile,
} from "@/core";

const maxed = autoProgress(MAX_LEVEL, null);
const withXp = (extra: number): CharacterProgress => ({ ...maxed, xp: totalXpFor(MAX_LEVEL) + extra });

function step(p: CharacterProgress): CharacterProgress {
  const r = breakThrough(p);
  assert.ok(r.ok, JSON.stringify(r));
  return r.progress;
}

describe("đột phá", () => {
  it("chưa tới cấp 30, thiếu kinh nghiệm hoặc đủ bậc thì không lên", () => {
    assert.deepEqual(breakThrough({ ...autoProgress(29, null), xp: 999_999 }), { ok: false, error: "locked" });
    assert.deepEqual(breakThrough(withXp(BREAKTHROUGH_XP[0] - 1)), { ok: false, error: "notEnoughXp" });
    assert.deepEqual(breakThrough({ ...withXp(999_999), breakthrough: BREAKTHROUGH_MAX }), { ok: false, error: "maxLevel" });
  });

  it("kinh nghiệm dư đã tích từ trước dùng được ngay, không bị trừ", () => {
    let p = withXp(BREAKTHROUGH_XP[0] + BREAKTHROUGH_XP[1] + 100);
    const xp = p.xp;
    p = step(step(p));
    assert.equal(p.xp, xp);
    assert.equal(breakthroughOf(p), 2);
    assert.deepEqual(breakthroughXp(p), { have: 100, need: BREAKTHROUGH_XP[2] });
    assert.deepEqual(breakThrough(p), { ok: false, error: "notEnoughXp" });
  });

  it("đủ năm bậc thì tổng điểm kỹ năng vừa đủ nâng hết sáu ô", () => {
    const oneSlot = Array.from({ length: SKILL_MAX_LEVEL - 1 }, (_, i) => UPGRADE_COST[i + 1]!).reduce((a, b) => a + b, 0);
    const start = addXp({ xp: 0, level: 1, skillPoints: 0, skillLevels: {}, branches: [] }, breakthroughTotalXp(BREAKTHROUGH_MAX)).progress;
    assert.equal(start.level, MAX_LEVEL);
    let p = start;
    for (const points of BREAKTHROUGH_POINTS) {
      const before = p.skillPoints;
      p = step(p);
      assert.equal(p.skillPoints, before + points);
    }
    assert.equal(p.skillPoints, 6 * oneSlot);
    assert.equal(breakthroughXp(p), null);
  });

  it("mỗi bậc tăng Máu, Công, Thủ gốc như một cấp, cấp vẫn là 30", () => {
    const base = mainCharacter("moc", "tuongSi");
    for (let tier = 0; tier <= BREAKTHROUGH_MAX; tier++) {
      const f = buildMain({ ...maxed, breakthrough: tier }, "moc", "tuongSi");
      const m = 1 + STAT_GROWTH * (MAX_LEVEL - 1 + tier);
      assert.deepEqual([f.level, f.maxHp, f.atk, f.def], [MAX_LEVEL, Math.round(base.maxHp * m), Math.round(base.atk * m), Math.round(base.def * m)]);
    }
  });

  it("bậc hỏng hoặc bậc có trước cấp 30 thì không cộng quá", () => {
    assert.equal(breakthroughOf({ ...maxed, breakthrough: 99 }), BREAKTHROUGH_MAX);
    assert.equal(breakthroughOf({ ...maxed, breakthrough: 1.5 }), 0);
    assert.equal(breakthroughOf({ ...maxed, breakthrough: "3" as unknown as number }), 0);
    assert.equal(breakthroughOf({ ...autoProgress(20, null), breakthrough: 3 }), 0);
  });
});

describe("đột phá trên hồ sơ", () => {
  const profile = (main: CharacterProgress): Profile => ({ ...newProfile(), main, companions: { ...newProfile().companions, haVan: main } });

  it("thao tác lên một bậc cho chủ tướng và tướng đã có, lưu rồi đọc lại còn nguyên", () => {
    const action = parseProfileAction({ type: "breakThrough", character: "haVan" });
    assert.deepEqual(action, { type: "breakThrough", character: "haVan" });
    const r = applyProfileAction(profile(withXp(BREAKTHROUGH_XP[0])), action!);
    assert.ok(r.ok);
    assert.equal(breakthroughOf(progressOf(r.profile, "haVan")), 1);
    assert.equal(breakthroughOf(r.profile.main), 0);
    const back = parseProfile(JSON.parse(JSON.stringify(r.profile)));
    assert.equal(breakthroughOf(progressOf(back, "haVan")), 1);
    assert.deepEqual(applyProfileAction(r.profile, { type: "breakThrough", character: "leHoan" }), { ok: false, error: "notOwned" });
    assert.equal(parseProfileAction({ type: "breakThrough" }), null);
  });

  it("sách kinh nghiệm dùng được sau cấp 30, không tiêu quá số cần cho bậc cuối", () => {
    const p = { ...profile(withXp(breakthroughTotalXp(BREAKTHROUGH_MAX) - totalXpFor(MAX_LEVEL) - 2 * XP_BOOK_XP)), xpBooks: 10 };
    const r = applyProfileAction(p, { type: "useXpBook", character: "haVan", amount: 10 });
    assert.ok(r.ok);
    assert.equal(r.profile.xpBooks, 8);
    assert.deepEqual(applyProfileAction(r.profile, { type: "useXpBook", character: "haVan", amount: 1 }), { ok: false, error: "maxLevel" });
  });

  it("trận thường có chỉ số đột phá, Quần Hùng thì không", () => {
    const plain = profile(maxed);
    const broken = profile({ ...maxed, breakthrough: BREAKTHROUGH_MAX });
    const stats = (team: ReturnType<typeof profileTeam>) => team.map((f) => [f.maxHp, f.atk, f.def]);
    assert.ok(profileTeam(broken, ["haVan"])[1]!.maxHp > profileTeam(plain, ["haVan"])[1]!.maxHp);
    assert.deepEqual(stats(arenaTeam(broken, ["haVan"])), stats(arenaTeam(plain, ["haVan"])));
  });
});

describe("chọn số sách để nâng", () => {
  it("mỗi mức lên thêm ít nhất một cấp, dùng ít sách nhất và không vượt số đang có", () => {
    const start = autoProgress(1, null);
    const plans = growthPlans(start, 10);
    assert.equal(nextGrowth(start)!.books, plans[0]!.books);
    let level = 1;
    for (const { books, progress } of plans) {
      assert.ok(books <= 10 && progress.level > level);
      assert.ok(addXp(start, (books - 1) * XP_BOOK_XP).progress.level < progress.level);
      assert.deepEqual(progress, addXp(start, books * XP_BOOK_XP).progress);
      level = progress.level;
    }
    assert.equal(level, addXp(start, 10 * XP_BOOK_XP).progress.level);
    assert.deepEqual(growthPlans(start, 0), []);
  });

  it("dừng ở cấp tối đa; sau đó là từng bậc đột phá, đủ kinh nghiệm thì không cần sách", () => {
    assert.equal(growthPlans(autoProgress(28, null), 999).at(-1)!.progress.level, MAX_LEVEL);
    assert.equal(breakthroughOf(growthPlans(autoProgress(28, null), 999).at(-1)!.progress), 0);
    const need = Math.ceil(BREAKTHROUGH_XP[0] / XP_BOOK_XP);
    assert.deepEqual(growthPlans(maxed, need - 1), []);
    assert.deepEqual(growthPlans(maxed, 999).map((x) => [x.books, breakthroughOf(x.progress)]), [[need, 1]]);
    assert.deepEqual(growthPlans(withXp(BREAKTHROUGH_XP[0]), 0).map((x) => x.books), [0]);
    assert.equal(nextGrowth({ ...withXp(99_999), breakthrough: BREAKTHROUGH_MAX }), null);
  });
});
