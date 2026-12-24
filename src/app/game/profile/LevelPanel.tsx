"use client";

// Hàng nâng cấp của một tướng (thẻ Tổng quan và Kho đồ), gọn một hàng (Shan 24/12/2026): thanh kinh nghiệm cần để lên cấp,
// số sách (bớt, gõ số, thêm) và icon sách, bấm icon là dùng ngay. Mở ra đã chọn sẵn đủ số sách cho cấp kế; hết sách thì khóa.

import { useState } from "react";
import { Button } from "@/components/ui";
import { QuantityField } from "@/components/ui/QuantityField";
import {
  addXp,
  booksToNextGrowth,
  BREAKTHROUGH_MAX,
  breakthroughOf,
  breakthroughXp,
  MAX_LEVEL,
  progressOf,
  totalXpFor,
  XP_BOOK_XP,
  xpToNext,
  type Profile,
  type ProfileAction,
} from "@/core";
import { ItemIcon } from "../art/items";
import { useAudio } from "../audio/AudioProvider";

export default function LevelPanel({ profile, id, busy, onAction }: { profile: Profile; id: string; busy: boolean; onAction: (a: ProfileAction) => Promise<string | null> }) {
  const { play: playSound } = useAudio();
  const [picked, setPicked] = useState<number | null>(null);
  const p = progressOf(profile, id);
  const have = profile.xpBooks ?? 0;
  const maxed = p.level >= MAX_LEVEL;
  const tierXp = breakthroughXp(p);
  const next = booksToNextGrowth(p);
  // Dưới cấp tối đa thì chọn được tới cấp 30; từ đó mỗi lần một bậc đột phá.
  const most = Math.min(have, maxed ? (next ?? 0) : Math.ceil((totalXpFor(MAX_LEVEL) - p.xp) / XP_BOOK_XP));
  const books = Math.min(most, picked ?? next ?? 0);
  const need = tierXp?.need ?? (maxed ? 1 : xpToNext(p.level));
  const now = next === null ? need : Math.min(need, tierXp?.have ?? p.xp - totalXpFor(p.level));
  const width = (xp: number) => ({ width: `${Math.min(100, (xp / need) * 100)}%` });
  const breaking = maxed && next !== null && books >= next;
  const label = maxed ? `Đột phá ${breakthroughOf(p)}/${BREAKTHROUGH_MAX}` : "Kinh nghiệm";

  const raise = async () => {
    if (books > 0 && (await onAction({ type: "useXpBook", character: id, amount: books })) !== null) return;
    setPicked(null);
    if (breaking && (await onAction({ type: "breakThrough", character: id })) !== null) return;
    if (breaking || addXp(p, books * XP_BOOK_XP).progress.level > p.level) playSound("ui.levelup");
  };

  return (
    <section aria-label="Nâng cấp" className="@container">
      {/* Khung hẹp (Kho đồ) thì thanh nằm riêng một dòng; điện thoại một hàng, bỏ nhãn vì bậc đã ghi ở dòng tên. */}
      <div className="flex items-center gap-2 @max-xs:flex-wrap">
      <span className="shrink-0 text-[15px] text-on-wood-soft @min-xs:@max-sm:sr-only">{label}</span>
      <div role="meter" aria-label={label} aria-valuenow={now} aria-valuemin={0} aria-valuemax={need} className="relative h-6 min-w-24 flex-1 overflow-hidden rounded-full bg-black/40 shadow-inner">
        {/* Phần nhạt là kinh nghiệm sẽ có thêm từ số sách đang chọn. */}
        <div className="absolute inset-y-0 left-0 bg-frame-gold opacity-25" style={width(now + books * XP_BOOK_XP)} />
        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-frame-bronze to-frame-gold opacity-70" style={width(now)} />
        <span className="absolute inset-0 flex items-center justify-center text-caption font-semibold text-on-wood tabular-nums [text-shadow:0_1px_2px_var(--black)]">{next === null ? "Tối đa" : `${now} / ${need}`}</span>
      </div>
      {next !== null && next > 0 && (
        <QuantityField value={books} min={Math.min(1, most)} max={most} disabled={busy || most === 0} onChange={setPicked} label="Số sách kinh nghiệm" hideLabel showMax={false} className="shrink-0" />
      )}
      {next !== null && (
        <Button className={next > 0 ? "size-11 shrink-0 px-0" : "min-h-11 shrink-0 px-3"} disabled={busy || (next > 0 && books === 0)} aria-label={next > 0 ? `Dùng ${books} sách kinh nghiệm` : undefined} title={`Đang có ${have} sách kinh nghiệm`} onClick={() => void raise()}>
          {next > 0 ? <ItemIcon id="xpBook" className="size-8" /> : "Đột phá"}
        </Button>
      )}
      </div>
    </section>
  );
}
