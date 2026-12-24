"use client";

// Ô nâng cấp của một tướng (thẻ Tổng quan và Kho đồ): thanh kinh nghiệm, cấp hoặc bậc đột phá kế cho gì, chọn lên mấy cấp
// bằng sách rồi bấm một nút. Số sách và tiến trình sau khi nâng lấy từ growthPlans của @/core.

import { useState } from "react";
import {
  BREAKTHROUGH_MAX,
  breakthroughOf,
  breakthroughXp,
  growthPlans,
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

const BTN = "barracks-btn min-h-9 pointer-coarse:min-h-11 rounded-lg whitespace-nowrap disabled:opacity-45";

export default function LevelPanel({ profile, id, busy, onAction }: { profile: Profile; id: string; busy: boolean; onAction: (a: ProfileAction) => Promise<string | null> }) {
  const { play: playSound } = useAudio();
  const [picked, setPicked] = useState(0);
  const p = progressOf(profile, id);
  const have = profile.xpBooks ?? 0;
  const maxed = p.level >= MAX_LEVEL;
  const tierXp = breakthroughXp(p);
  const done = maxed && !tierXp;
  const need = tierXp?.need ?? (maxed ? 1 : xpToNext(p.level));
  const now = done ? 1 : Math.min(need, tierXp?.have ?? p.xp - totalXpFor(p.level));

  const plans = growthPlans(p, have);
  const at = Math.min(picked, plans.length - 1);
  const plan = plans[at];
  const target = plan ?? nextGrowth(p);
  const label = target && (maxed ? `Bậc ${breakthroughOf(target.progress)}` : `Cấp ${target.progress.level}`);
  const before = fighterOf(profile, id, false);
  const after = target && fighterOf(withProgress(profile, id, target.progress), id, false);
  const gains = after ? STATS.filter((s) => after[s] > before[s]).map((s) => `${STAT_NAME[s]} +${after[s] - before[s]}`) : [];
  const points = target ? target.progress.skillPoints - p.skillPoints : 0;

  const spend = async (books: number, reached: boolean) => {
    if (books > 0 && (await onAction({ type: "useXpBook", character: id, amount: books })) !== null) return;
    if (reached && maxed && (await onAction({ type: "breakThrough", character: id })) !== null) return;
    setPicked(0);
    if (reached) playSound("ui.levelup");
  };

  return (
    <section aria-label="Nâng cấp" className="barracks-inset flex flex-col gap-2 rounded-lg px-3 py-2 text-sm">
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-[15px] text-[var(--on-wood-soft)]">{maxed ? `Đột phá ${breakthroughOf(p)}/${BREAKTHROUGH_MAX}` : "Kinh nghiệm"}</span>
        <div role="meter" aria-label="Kinh nghiệm" aria-valuenow={now} aria-valuemin={0} aria-valuemax={need} className="h-2.5 flex-1 overflow-hidden rounded-full bg-black/40 shadow-inner">
          <div className="h-full rounded-full bg-gradient-to-r from-frame-bronze to-frame-gold-hi" style={{ width: `${(now / need) * 100}%` }} />
        </div>
        <span className="text-right text-[15px] text-on-wood tabular-nums">{done ? "Tối đa" : `${now} / ${need}`}</span>
      </div>
      {target && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <p className="min-w-36 flex-1 leading-snug max-sm:basis-full" aria-live="polite">
            <b className="text-title-on-wood">{label}:</b> {[...gains, `${points} điểm kỹ năng`].join(", ")}
          </p>
          <div className="flex items-center gap-1" role="group" aria-label="Sách kinh nghiệm">
            {plans.length > 1 && (
              <button type="button" aria-label="Bớt một cấp" disabled={busy || at <= 0} onClick={() => setPicked(at - 1)} className={`${BTN} w-9 pointer-coarse:w-11 text-lg leading-none`}>−</button>
            )}
            {target.books > 0 && (
              <span className="flex items-center gap-1 px-0.5 tabular-nums" title={`Cần ${target.books} sách kinh nghiệm, đang có ${have}`}>
                <ItemIcon id="xpBook" className="size-6 shrink-0" />
                {/* Đủ sách: dùng mấy cuốn trên số đang có; thiếu: đang có mấy cuốn trên số cần. */}
                {plan ? `${target.books}/${have}` : <span className="text-warning">{have}/{target.books}</span>}
              </span>
            )}
            {plans.length > 1 && (
              <button type="button" aria-label="Thêm một cấp" disabled={busy || at >= plans.length - 1} onClick={() => setPicked(at + 1)} className={`${BTN} w-9 pointer-coarse:w-11 text-lg leading-none`}>+</button>
            )}
          </div>
          {plan ? (
            <button type="button" disabled={busy} onClick={() => void spend(plan.books, true)} className={`${BTN} is-action px-4`}>
              {maxed ? "Đột phá" : `Lên cấp ${plan.progress.level}`}
            </button>
          ) : (
            <>
              {have > 0 && <button type="button" disabled={busy} onClick={() => void spend(have, false)} className={`${BTN} px-3`}>Dùng {have}</button>}
              <SceneLink scene="SHOP" className={`${BTN} px-3 leading-9 pointer-coarse:leading-11`}>Mua sách</SceneLink>
            </>
          )}
        </div>
      )}
    </section>
  );
}
