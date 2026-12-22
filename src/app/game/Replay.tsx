"use client";
// Xem lại ván cờ từng nước sau khi xong ván (Shan 23/12/2026), dùng chung cho Tam Quân Kỳ và Vây Thành Kỳ. Màn chơi tự dựng
// thế cờ ở nước `at`; ở đây chỉ giữ đang xem nước nào, phím tắt và hàng nút.

import { useCallback, useEffect, useState } from "react";
import { Button, ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, SkipIcon } from "@/components/ui";

const AUTO_MS = 900;

export interface Replay {
  /** Đang xem thế sau nước thứ `at` (0 là bàn lúc mới bày). */
  readonly at: number;
  readonly total: number;
  /** Đang đứng ở thế cuối ván. */
  readonly atEnd: boolean;
  readonly playing: boolean;
  readonly go: (at: number) => void;
  readonly toggle: () => void;
}

/** `active`: ván đã xong nên cho xem lại. Vào ván mới thì tự về thế cuối. */
export function useReplay(total: number, active: boolean): Replay {
  const [stop, setStop] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  if (!active && (stop !== null || playing)) {
    setStop(null);
    setPlaying(false);
  }
  const at = active && stop !== null ? Math.min(stop, total) : total;
  const running = playing && active && at < total;

  const go = useCallback((n: number) => {
    setPlaying(false);
    const next = Math.max(0, Math.min(total, n));
    setStop(next === total ? null : next);
  }, [total]);
  const toggle = useCallback(() => {
    if (running) return setPlaying(false);
    if (at >= total) setStop(0);
    setPlaying(true);
  }, [running, at, total]);

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setStop(at + 1), AUTO_MS);
    return () => window.clearTimeout(id);
  }, [running, at]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]") || target?.closest("input, textarea, select, [role=tablist]")) return;
      const next = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: total }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      e.stopPropagation();
      go(next);
    };
    // Bắt trước bàn cờ: khi xem lại, mũi tên là lùi và tiến nước chứ không dời con trỏ trên bàn.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active, at, total, go]);

  return { at, total, atEnd: at >= total, playing: running, go, toggle };
}

export function ReplayBar({ replay }: { replay: Replay }) {
  const { at, total, playing, go, toggle } = replay;
  return (
    <div role="group" aria-label="Xem lại ván" className="ui-frame-inset flex w-full flex-col gap-2 p-2 fit-short:gap-0.5 fit-short:p-1">
      <div className="flex items-center justify-between gap-1">
        <Button variant="secondary" size="icon" title="Về đầu ván" aria-label="Về đầu ván" aria-keyshortcuts="Home" disabled={at === 0} onClick={() => go(0)}><SkipIcon className="size-5 rotate-180" /></Button>
        <Button variant="secondary" size="icon" title="Lùi một nước" aria-label="Lùi một nước" aria-keyshortcuts="ArrowLeft" disabled={at === 0} onClick={() => go(at - 1)}><ChevronLeftIcon className="size-5" /></Button>
        <Button size="icon" title={playing ? "Dừng" : "Tự chạy"} aria-label={playing ? "Dừng" : "Tự chạy từng nước"} onClick={toggle}>{playing ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5" />}</Button>
        <Button variant="secondary" size="icon" title="Tiến một nước" aria-label="Tiến một nước" aria-keyshortcuts="ArrowRight" disabled={at === total} onClick={() => go(at + 1)}><ChevronRightIcon className="size-5" /></Button>
        <Button variant="secondary" size="icon" title="Tới cuối ván" aria-label="Tới cuối ván" aria-keyshortcuts="End" disabled={at === total} onClick={() => go(total)}><SkipIcon className="size-5" /></Button>
      </div>
      <label className="flex items-center gap-2 text-caption text-on-wood-soft">
        <span className="shrink-0 tabular-nums">Nước {at}/{total}</span>
        <input type="range" min={0} max={total} value={at} onChange={(e) => go(Number(e.target.value))} aria-label="Chọn nước để xem" className="h-6 min-w-0 flex-1 fit-short:h-5 accent-[var(--frame-gold)]" />
      </label>
    </div>
  );
}
