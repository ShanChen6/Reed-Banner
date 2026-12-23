"use client";

// Một dòng nhiệm vụ (tiến độ và nút nhận thưởng), dùng chung cho màn Nhiệm vụ và khung Nhiệm vụ ngày ở Nhật Lệnh.

import { useState } from "react";
import { Button } from "@/components/ui";
import { FrameDialog, FrameInset } from "@/components/game-ui";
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

const rewardText = (r: Row) => `${r.gold} vàng${r.tickets ? ` +${r.tickets} phiếu` : ""}`;

export function QuestItem({ r, busy, onClaim }: { r: Row; busy: boolean; onClaim: (r: Row) => void }) {
  // Bấm vào thẻ (ngoài nút nhận) mở hộp chi tiết: tên đầy đủ, tiến độ, thưởng (Shan 12/12/2026).
  const [open, setOpen] = useState(false);
  return (
    // Mọi thẻ cao bằng nhau và gọn (Shan 12/12/2026): tên một dòng (dài thì cắt, đủ ở hộp chi tiết), thanh tiến độ ngay
    // dưới. Thẻ nhận được viền ngọc, thẻ đã nhận mờ đi.
    <FrameInset
      className={`flex h-16 min-w-0 items-center gap-2 px-2.5 py-2 tab-land:h-17 tab-land:py-1.5 ${claimable(r) ? "border-jade/70" : ""} ${r.claimed ? "opacity-60" : ""}`}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={r.title}
        aria-haspopup="dialog"
        aria-label={`Xem chi tiết: ${r.title}`}
        className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1.5 self-stretch justify-center overflow-hidden rounded-md text-left focus-visible:outline-2 focus-visible:outline-frame-gold"
      >
        {/* Safari không co nút theo min-w-0: chữ dài đẩy cả trang tràn ngang (Shan 16/12/2026), nên khung nút cắt và chữ rộng tối đa bằng nút. */}
        <span className="block w-full max-w-full truncate leading-tight font-semibold tab-land:line-clamp-2 tab-land:text-sm tab-land:leading-tight tab-land:whitespace-normal">{r.title}</span>
        <span className="flex w-full items-center gap-2 text-caption leading-none text-on-wood-soft">
          <span
            className="h-2 flex-1 overflow-hidden rounded-full bg-black/40"
            role="meter"
            aria-label={r.title}
            aria-valuenow={r.value}
            aria-valuemin={0}
            aria-valuemax={r.target}
          >
            <span className={`block h-full ${r.done ? "bg-jade" : "bg-frame-gold"}`} style={{ width: `${(100 * r.value) / r.target}%` }} />
          </span>
          <span className="tabular-nums">
            {r.value}/{r.target}
          </span>
        </span>
      </button>
      <ClaimButton r={r} busy={busy} onClaim={onClaim} className="w-24 tab-land:w-20 tab-land:px-2" />
      {open && (
        <FrameDialog open narrow title={r.title} onClose={() => setOpen(false)}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-on-wood">
            <dt className="text-on-wood-soft">Tiến độ</dt>
            <dd className="tabular-nums font-semibold">
              {Math.min(r.value, r.target)}/{r.target}
            </dd>
            <dt className="text-on-wood-soft">Thưởng</dt>
            <dd className="font-semibold">{rewardText(r)}</dd>
            <dt className="text-on-wood-soft">Trạng thái</dt>
            <dd className={claimable(r) ? "font-semibold text-jade" : undefined}>
              {r.claimed ? "Đã nhận thưởng" : claimable(r) ? "Đã xong, nhận thưởng được" : "Đang làm"}
            </dd>
          </dl>
          <div className="h-3 overflow-hidden rounded-full bg-black/40" aria-hidden>
            <div className={`h-full ${r.done ? "bg-jade" : "bg-frame-gold"}`} style={{ width: `${(100 * Math.min(r.value, r.target)) / r.target}%` }} />
          </div>
          {claimable(r) && (
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => {
                onClaim(r);
                setOpen(false);
              }}
              className="min-h-11 self-start border-frame-gold px-6 text-title-on-wood"
            >
              Nhận {rewardText(r)}
            </Button>
          )}
        </FrameDialog>
      )}
    </FrameInset>
  );
}

function ClaimButton({ r, busy, onClaim, className }: { r: Row; busy: boolean; onClaim: (r: Row) => void; className?: string }) {
  return (
    <Button
      size="sm"
      variant={claimable(r) ? "secondary" : "ghost"}
      disabled={busy || !claimable(r)}
      onClick={() => onClaim(r)}
      className={`shrink-0 text-caption ${claimable(r) ? "border-frame-gold text-title-on-wood" : "text-on-wood-soft"} ${className ?? ""}`}
    >
      {r.claimed ? "Đã nhận" : rewardText(r)}
    </Button>
  );
}
