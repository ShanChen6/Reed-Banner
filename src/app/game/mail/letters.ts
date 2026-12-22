// Gom các dòng thưởng tự nhận (profile.autoRewards) thành thư trong Hòm thư: mỗi kỳ của một nguồn là một lá thư (mọi
// nhiệm vụ ngày 03/11 chung một thư, thưởng hạng Nhật Lệnh kỳ 03/11 một thư...). Thuần, không đụng React để test được.

import { autoRewardId, questById, type AutoReward, type RankRewardMode } from "@/core";

export interface Letter {
  /** Khóa thư: nguồn, khóa (trừ nhiệm vụ), kỳ. */
  readonly id: string;
  /** Id các dòng trong thư, gửi lên server khi xóa. */
  readonly ids: readonly string[];
  readonly title: string;
  /** Đoạn mở thư. */
  readonly body: string;
  /** Tên từng nhiệm vụ đã tự nhận (chỉ thư nhiệm vụ). */
  readonly lines: readonly string[];
  readonly gold: number;
  readonly tickets: number;
  readonly bundles: number;
  readonly stones: number;
  /** Lúc tự nhận muộn nhất trong thư (ms). */
  readonly at: number;
}

const MODE_NAME: Record<RankRewardMode, string> = {
  daily: "Nhật Lệnh",
  destiny: "Tháp Thiên Mệnh",
  survival: "Trấn Ải",
  arena: "Quần Hùng",
  pvp: "Thư Hùng",
  tamTuongKy: "Tầm Tướng Ký",
  trade: "Hành Thương Ký",
};

const FORMATION_LEVEL: Record<string, string> = { thuong: "Thường", kho: "Khó", "dai-tran": "Đại trận" };

/** "2026-11-03" thành "03/11/2026"; khóa dạng khác (chu kỳ tháp) giữ nguyên. */
export function periodLabel(period: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(period);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : period;
}

const isWeekly = (r: AutoReward) => r.key.startsWith("w.");

function letterKey(r: AutoReward): string {
  if (r.source === "quest") return `quest:${isWeekly(r) ? "week" : "day"}:${r.period}`;
  return `${r.source}:${r.key}:${r.period}`;
}

function heading(r: AutoReward): { title: string; body: string } {
  const when = periodLabel(r.period);
  if (r.source === "quest")
    return isWeekly(r)
      ? { title: "Thưởng nhiệm vụ tuần", body: `Tuần bắt đầu ${when}, tướng quân đã hoàn thành nhiệm vụ mà chưa nhận thưởng. Doanh trại đã nhận thay và cất vào hành trang.` }
      : { title: "Thưởng nhiệm vụ ngày", body: `Ngày ${when}, tướng quân đã hoàn thành nhiệm vụ mà chưa nhận thưởng. Doanh trại đã nhận thay và cất vào hành trang.` };
  if (r.source === "rank") {
    const mode = MODE_NAME[r.key as RankRewardMode] ?? r.key;
    return { title: `Thưởng xếp hạng ${mode}`, body: `Kỳ ${when} của ${mode} đã khép, thưởng hạng của tướng quân chưa nhận nên doanh trại đã nhận thay và gửi kèm thư này.` };
  }
  const level = FORMATION_LEVEL[r.key] ?? r.key;
  return { title: `Thưởng Trận Đồ – ${level}`, body: `Kỳ ${when} của Trận Đồ bậc ${level} đã khép, ván thắng của tướng quân chưa nhận thưởng nên doanh trại đã nhận thay và gửi kèm thư này.` };
}

/** Thư mới nhất lên đầu. */
export function lettersOf(rewards: readonly AutoReward[]): Letter[] {
  const groups = new Map<string, AutoReward[]>();
  for (const r of rewards) groups.set(letterKey(r), [...(groups.get(letterKey(r)) ?? []), r]);
  return [...groups.entries()]
    .map(([id, rs]): Letter => {
      const sum = (f: (r: AutoReward) => number | undefined) => rs.reduce((s, r) => s + (f(r) ?? 0), 0);
      return {
        id,
        ids: rs.map(autoRewardId),
        ...heading(rs[0]!),
        lines: rs[0]!.source === "quest" ? rs.map((r) => questById(r.key)?.title ?? r.key) : [],
        gold: sum((r) => r.gold),
        tickets: sum((r) => r.tickets),
        bundles: sum((r) => r.bundles),
        stones: sum((r) => r.stones),
        at: Math.max(...rs.map((r) => r.at)),
      };
    })
    .sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1));
}
