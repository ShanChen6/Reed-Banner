"use client";

// Một dòng nhiệm vụ (tiến độ và nút nhận thưởng), dùng chung cho màn Nhiệm vụ và khung Nhiệm vụ ngày ở Nhật Lệnh.

import { Button } from "@/components/ui";
import { FrameInset } from "@/components/game-ui";
import { questProgress, type Profile, type ProfileAction, type QuestDef } from "@/core";

export interface Row {
  readonly id: string;
  readonly title: string;
  readonly gold: number;
  readonly value: number;
  readonly target: number;
  readonly done: boolean;
  readonly claimed: boolean;
  readonly action: ProfileAction;
  /** Phiếu Tầm Tướng Ký kèm thưởng (chỉ khi chế độ bật và người chơi đã vào chế độ). */
  readonly tickets?: number;
}

export function questRow(p: Profile, q: QuestDef, now: number): Row {
  return {
    ...q,
    ...questProgress(p.quests, q, now),
    action: { type: "claimQuest", id: q.id },
  };
}

export const claimable = (r: Row) => r.done && !r.claimed;

export function QuestItem({ r, busy, onClaim }: { r: Row; busy: boolean; onClaim: (r: Row) => void }) {
  return (
    // Mọi thẻ cao bằng nhau và gọn (Shan 12/12/2026): tên một dòng (dài thì cắt, giữ đủ ở title), thanh tiến độ ngay dưới. Thẻ nhận được viền
    // ngọc, thẻ đã nhận mờ đi.
    <FrameInset
      className={`flex h-16 items-center gap-2 px-2.5 py-2 ${claimable(r) ? "border-jade/70" : ""} ${r.claimed ? "opacity-60" : ""}`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="truncate leading-tight font-semibold" title={r.title}>{r.title}</p>
        <div className="flex items-center gap-2 text-caption leading-none text-on-wood-soft">
          <div
            className="h-2 flex-1 overflow-hidden rounded-full bg-black/40"
            role="meter"
            aria-label={r.title}
            aria-valuenow={r.value}
            aria-valuemin={0}
            aria-valuemax={r.target}
          >
            <div className={`h-full ${r.done ? "bg-jade" : "bg-frame-gold"}`} style={{ width: `${(100 * r.value) / r.target}%` }} />
          </div>
          <span className="tabular-nums">
            {r.value}/{r.target}
          </span>
        </div>
      </div>
      <Button
        size="sm"
        variant={claimable(r) ? "secondary" : "ghost"}
        disabled={busy || !claimable(r)}
        onClick={() => onClaim(r)}
        className={`w-24 shrink-0 text-caption ${claimable(r) ? "border-frame-gold text-title-on-wood" : "text-on-wood-soft"}`}
      >
        {r.claimed ? "Đã nhận" : `${r.gold} vàng${r.tickets ? ` +${r.tickets} phiếu` : ""}`}
      </Button>
    </FrameInset>
  );
}

