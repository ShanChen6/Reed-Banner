"use client";

// Hàng nâng cấp của một tướng (thẻ Tổng quan và Kho đồ), một hàng một nút (Shan 24/12/2026: "làm đơn giản, không tốn nhiều
// không gian"). Đủ sách thì lên cấp kế hoặc đột phá, thiếu thì dùng hết sách đang có, hết sách thì sang Cửa Hàng.

import {
  BREAKTHROUGH_MAX,
  breakthroughOf,
  breakthroughXp,
  MAX_LEVEL,
  nextGrowth,
  progressOf,
  totalXpFor,
  withProgress,
  xpToNext,
  type Profile,
  type ProfileAction,
} from "@/core";
import { ItemIcon } from "../art/items";
import { useAudio } from "../audio/AudioProvider";
import { STAT_NAME } from "../battle/labels";
import { SceneLink } from "../SceneContext";
import { fighterOf } from "./roster";

const STATS = ["maxHp", "atk", "def"] as const;
const BTN = "barracks-btn flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-sm whitespace-nowrap pointer-coarse:min-h-11 disabled:opacity-45";

export default function LevelPanel({ profile, id, busy, onAction }: { profile: Profile; id: string; busy: boolean; onAction: (a: ProfileAction) => Promise<string | null> }) {
  const { play: playSound } = useAudio();
  const p = progressOf(profile, id);
  const have = profile.xpBooks ?? 0;
  const maxed = p.level >= MAX_LEVEL;
  const tierXp = breakthroughXp(p);
  const next = nextGrowth(p);
  const need = tierXp?.need ?? (maxed ? 1 : xpToNext(p.level));
  const now = next ? Math.min(need, tierXp?.have ?? p.xp - totalXpFor(p.level)) : need;
  const label = maxed ? `Đột phá ${breakthroughOf(p)}/${BREAKTHROUGH_MAX}` : "Kinh nghiệm";

  // Nâng xong được gì: chỉ đọc ở lời nhắc của nút, để hàng này gọn.
  const gains = () => {
    if (!next) return "";
    const [a, b] = [fighterOf(profile, id, false), fighterOf(withProgress(profile, id, next.progress), id, false)];
    return [...STATS.filter((s) => b[s] > a[s]).map((s) => `${STAT_NAME[s]} +${b[s] - a[s]}`), `${next.progress.skillPoints - p.skillPoints} điểm kỹ năng`].join(", ");
  };
  const raise = async (books: number) => {
    if (books > 0 && (await onAction({ type: "useXpBook", character: id, amount: books })) !== null) return;
    if (maxed && (await onAction({ type: "breakThrough", character: id })) !== null) return;
    playSound("ui.levelup");
  };

  return (
    <section aria-label="Nâng cấp" className="flex items-center gap-2 sm:gap-3">
      <span className="shrink-0 text-[15px] text-on-wood-soft">{label}</span>
      <div role="meter" aria-label={label} aria-valuenow={now} aria-valuemin={0} aria-valuemax={need} className="relative h-6 min-w-0 flex-1 overflow-hidden rounded-full bg-black/40 shadow-inner">
        <div className="h-full bg-gradient-to-r from-frame-bronze to-frame-gold opacity-70" style={{ width: `${(now / need) * 100}%` }} />
        <span className="absolute inset-0 flex items-center justify-center text-caption font-semibold text-on-wood tabular-nums [text-shadow:0_1px_2px_var(--black)]">{next ? `${now} / ${need}` : "Tối đa"}</span>
      </div>
      {next && (have >= next.books ? (
        <button type="button" disabled={busy} title={gains()} onClick={() => void raise(next.books)} className={`${BTN} is-action`}>
          {maxed ? "Đột phá" : `Lên cấp ${next.progress.level}`}
          {next.books > 0 && <span className="flex items-center gap-0.5 tabular-nums"><ItemIcon id="xpBook" className="size-5" /><span className="sr-only">tốn </span>{next.books}<span className="sr-only"> sách</span></span>}
        </button>
      ) : have > 0 ? (
        <button type="button" disabled={busy} title={`Cần ${next.books} sách để ${maxed ? "đột phá" : `lên cấp ${next.progress.level}`}`} onClick={() => void onAction({ type: "useXpBook", character: id, amount: have })} className={BTN}>
          Dùng {have} sách
        </button>
      ) : (
        <SceneLink scene="SHOP" className={BTN}>Mua sách</SceneLink>
      ))}
    </section>
  );
}
