import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyProfileAction,
  MAIL_KEEP_DAYS,
  autoRewardId,
  newProfile,
  parseProfile,
  parseProfileAction,
  settleForgottenQuests,
  type Profile,
} from "../../src/core";
import { openProfile } from "../../src/server/autoRewards";
import { MemoryDailyStore } from "../../src/server/daily";
import type { FormationDeps } from "../../src/server/formation";
import { MemoryProfileStore, loadProfile, loadSettledProfile, updateProfile } from "../../src/server/profiles";
import { MemoryRankRewardStore, autoClaimRankRewards, claimRankReward, dailySource, type RankRewardDeps } from "../../src/server/rankRewards";

const DAY = 24 * 3600_000;
const VN = (iso: string) => Date.parse(iso) - 7 * 3600_000; // giờ Việt Nam → mốc UTC
const NOW = VN("2026-11-04T12:00:00Z"); // thứ Tư 12 giờ trưa giờ Việt Nam
const YESTERDAY = "2026-11-03";

/** Hồ sơ đã đánh 3 trận và thắng 2 trận hôm qua, chưa bấm nhận nhiệm vụ nào. */
function playedYesterday(): Profile {
  const p = newProfile();
  return { ...p, quests: { ...p.quests, day: YESTERDAY, week: "2026-11-02", dayStats: { play: 3, win: 2 }, weekStats: { play: 3, win: 2 } } };
}

describe("tự nhận nhiệm vụ bỏ quên", () => {
  it("sang ngày mới: nhiệm vụ ngày đã xong được cộng vàng và ghi thư; gọi lại không cộng trùng", () => {
    const r = settleForgottenQuests(playedYesterday(), NOW);
    assert.deepEqual(r.items.map((i) => [i.source, i.key, i.period, i.gold]), [
      ["quest", "d.play3", YESTERDAY, 60],
      ["quest", "d.win2", YESTERDAY, 80],
    ]);
    assert.equal(r.profile.gold, 140);
    assert.equal(r.profile.autoRewards?.length, 2);
    const again = settleForgottenQuests(r.profile, NOW + 1000);
    assert.equal(again.items.length, 0);
    assert.equal(again.profile.gold, 140);
  });

  it("cùng ngày thì không tự nhận; nhiệm vụ đã bấm nhận thì không cộng lại", () => {
    const p = playedYesterday();
    assert.equal(settleForgottenQuests(p, VN("2026-11-03T20:00:00Z")).items.length, 0);
    const claimed = { ...p, quests: { ...p.quests, claimed: ["d.play3"] } };
    assert.deepEqual(settleForgottenQuests(claimed, NOW).items.map((i) => i.key), ["d.win2"]);
  });

  it("sang tuần mới: nhiệm vụ tuần đã xong cũng được tự nhận", () => {
    const p = playedYesterday();
    const done = { ...p, quests: { ...p.quests, weekStats: { win: 15 } } };
    const keys = settleForgottenQuests(done, NOW + 7 * DAY).items.map((i) => i.key);
    assert.ok(keys.includes("w.win15"));
  });

  it("mọi lần ghi hồ sơ trên server đều tự nhận trước (trận xong, điểm danh...)", async () => {
    const profiles = new MemoryProfileStore();
    await profiles.put("a", playedYesterday(), 0);
    const r = await updateProfile(profiles, "a", (p) => applyProfileAction(p, { type: "checkIn" }, NOW), NOW);
    assert.ok(r.ok);
    assert.equal(r.stored.profile.gold, 140 + 80);
    assert.deepEqual(r.stored.profile.autoRewards?.map((i) => i.key), ["d.play3", "d.win2"]);
  });
});

describe("Hòm thư thưởng tự nhận", () => {
  it("xóa thư theo id, id lạ bỏ qua; hết thư thì bỏ trường", () => {
    const { profile } = settleForgottenQuests(playedYesterday(), NOW);
    const first = autoRewardId(profile.autoRewards![0]!);
    const action = parseProfileAction({ type: "deleteMail", ids: [first, "rank:la:1"] });
    assert.deepEqual(action, { type: "deleteMail", ids: [first, "rank:la:1"] });
    const r = applyProfileAction(profile, action!);
    assert.ok(r.ok);
    assert.deepEqual(r.profile.autoRewards?.map((i) => i.key), ["d.win2"]);
    const all = applyProfileAction(r.profile, { type: "deleteMail", ids: [autoRewardId(r.profile.autoRewards![0]!)] });
    assert.ok(all.ok);
    assert.equal("autoRewards" in all.profile, false);
    assert.equal(all.profile.gold, 140); // xóa thư không trừ vàng
  });

  it("thư tự xóa sau 30 ngày khi mở game, vàng đã cộng vẫn giữ", async () => {
    const store = new MemoryProfileStore();
    const { profile } = settleForgottenQuests(playedYesterday(), NOW);
    const old = profile.autoRewards!.map((r, i) => (i === 0 ? r : { ...r, at: NOW + DAY }));
    await store.put("a_mail", { ...profile, autoRewards: old }, 0);
    const limit = NOW + MAIL_KEEP_DAYS * DAY;
    const onTime = await loadSettledProfile(store, "a_mail", limit);
    assert.equal(onTime.profile.autoRewards?.length, 2);
    const late = await loadSettledProfile(store, "a_mail", limit + 1);
    assert.deepEqual(late.profile.autoRewards?.map((r) => r.key), [old[1]!.key]);
    assert.equal(late.profile.gold, profile.gold);
    assert.equal((await loadProfile(store, "a_mail")).profile.autoRewards?.length, 1);
    const gone = await loadSettledProfile(store, "a_mail", limit + DAY + 1);
    assert.equal(gone.profile.autoRewards, undefined);
    // Không còn gì đổi thì không ghi thêm.
    assert.equal((await loadSettledProfile(store, "a_mail", limit + DAY + 2)).version, gone.version);
  });

  it("dữ liệu rác trong autoRewards bị bỏ khi đọc hồ sơ", () => {
    const { profile } = settleForgottenQuests(playedYesterday(), NOW);
    const raw = { ...profile, autoRewards: [...profile.autoRewards!, { source: "la" }, null, 5], autoClaimDay: "hôm nay" };
    const parsed = parseProfile(raw);
    assert.equal(parsed.autoRewards?.length, 2);
    assert.equal("autoClaimDay" in parsed, false);
    assert.equal(parseProfileAction({ type: "deleteMail", ids: "x" }), null);
  });
});

async function dailyWith(day: string, scores: Record<string, number>) {
  const store = new MemoryDailyStore();
  let t = 1;
  for (const [owner, s] of Object.entries(scores)) {
    await store.start(day, owner, `m_${owner}`, t++);
    await store.finish(day, owner, { won: true, turns: 30, permille: 500, score: s }, t++);
  }
  return store;
}

describe("tự nhận thưởng hạng bỏ quên", () => {
  const rankDeps = async (now: number, profiles = new MemoryProfileStore(), claims = new MemoryRankRewardStore()): Promise<RankRewardDeps> => ({
    sources: [dailySource(await dailyWith(YESTERDAY, { a: 900, b: 800 }))],
    claims,
    profiles,
    now,
    isSignedIn: async () => true,
  });

  it("kỳ vừa khép chưa đủ một ngày thì để người chơi tự bấm", async () => {
    const d = await rankDeps(NOW);
    assert.equal(await autoClaimRankRewards(d, "a"), 0);
    assert.equal((await loadProfile(d.profiles, "a")).profile.gold, 0);
  });

  it("khép quá một ngày: tự nhận, ghi thư; sau đó bấm nhận báo đã nhận", async () => {
    const d = await rankDeps(NOW + DAY);
    assert.equal(await autoClaimRankRewards(d, "a"), 1);
    const p = (await loadProfile(d.profiles, "a")).profile;
    assert.equal(p.gold, 100);
    assert.deepEqual(p.autoRewards?.map((i) => [i.source, i.key, i.period, i.gold]), [["rank", "daily", YESTERDAY, 100]]);
    assert.deepEqual(await claimRankReward(d, "a", "daily", YESTERDAY), { ok: false, error: "alreadyClaimed" });
    assert.equal(await autoClaimRankRewards(d, "a"), 0);
  });

  it("khách chưa đăng nhập không được tự nhận", async () => {
    const d = { ...(await rankDeps(NOW + DAY)), isSignedIn: async () => false };
    assert.equal(await autoClaimRankRewards(d, "a"), 0);
  });

  it("mở game: dò mỗi ngày một lần, cùng lúc tự nhận nhiệm vụ kỳ cũ", async () => {
    const profiles = new MemoryProfileStore();
    await profiles.put("a", playedYesterday(), 0);
    const claims = new MemoryRankRewardStore();
    let rankCalls = 0;
    const now = NOW + DAY;
    const base = await rankDeps(now, profiles, claims);
    const formation = { enabled: false } as FormationDeps;
    const deps = { profiles, now, formation: () => formation, rank: () => (rankCalls++, base) };
    const first = await openProfile(deps, "a");
    assert.equal(first.profile.gold, 140 + 100);
    assert.equal(first.profile.autoRewards?.length, 3);
    assert.equal(first.profile.autoClaimDay, "2026-11-05");
    await openProfile(deps, "a");
    assert.equal(rankCalls, 1);
  });
});
