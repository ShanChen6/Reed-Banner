"use client";

// Mảnh dùng chung cho màn chọn đội toàn phần trên điện thoại (StepScreen, Shan chọn 15–16/12/2026 theo mẫu Tháp Thí
// Luyện): hàng chip hệ cuộn ngang kèm nút lọc thêm, lưới 4 cột ô chân dung cuộn dọc, và dải chân dung đội đã chọn ở màn
// chính (bấm mở màn chọn đội).

import type { ReactNode } from "react";
import { ELEMENTS, type Element, type Profession } from "@/core";
import { Button, ChoiceChip } from "@/components/ui";
import { LockIcon, SlidersIcon } from "@/components/ui/icons";
import { LoopRow } from "@/components/ui/LoopRow";
import { cn } from "@/lib/cn";
import { ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";
import { ElementIcon, ProfessionIcon } from "./icons";
import { Portrait } from "./portraits";

/** Hệ và nghề bằng hai icon; tên đầy đủ đọc qua chữ ẩn. */
export function PhoneBuildIcons({ element, profession, className }: { element: Element; profession: Profession; className?: string }) {
  const text = `${ELEMENT_NAME[element]}, ${PROFESSION_NAME[profession]}`;
  return (
    <span className={cn("flex items-center gap-1.5", className)} title={text}>
      <ElementIcon element={element} className="size-4 shrink-0" />
      <ProfessionIcon profession={profession} className="size-4 shrink-0" />
      <span className="sr-only">{text}</span>
    </span>
  );
}

/** Hàng chip hệ (tổng hợp + 7 hệ) cuộn ngang trong lề, nút lọc thêm (tìm tên, nghề) có số bộ lọc đang bật. */
export function PhoneElementFilter({ element, onElement, moreCount = 0, onMore, moreLabel = "Tìm tên, lọc nghề" }: {
  element: Element | null;
  onElement: (next: Element | null) => void;
  moreCount?: number;
  /** Bỏ trống thì không có nút lọc thêm. */
  onMore?: () => void;
  moreLabel?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      {/* Chip "tất cả" là icon hệ tổng hợp; chọn hệ thì chip tự vào giữa, hàng cuộn khép vòng (Shan 16/12/2026). */}
      <LoopRow role="group" aria-label="Lọc theo hệ" selected={element ?? "all"}
        className="fade-x flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none] [&>*>*]:shrink-0"
        render={() => (
          <>
            <ChoiceChip selected={element === null} className="min-h-11 min-w-11 px-2" aria-label="Tất cả hệ" title="Tất cả hệ" onClick={() => onElement(null)}>
              <ElementIcon element="tongHop" className="size-5" />
            </ChoiceChip>
            {ELEMENTS.map((e) => (
              <ChoiceChip key={e} selected={element === e} className="min-h-11 min-w-11 px-2" aria-label={`Hệ ${ELEMENT_NAME[e]}`} title={`Hệ ${ELEMENT_NAME[e]}`}
                onClick={() => onElement(element === e ? null : e)}>
                <ElementIcon element={e} className="size-5" />
              </ChoiceChip>
            ))}
          </>
        )} />
      {onMore && (
      <Button variant="secondary" type="button" className="relative min-h-11 min-w-11 shrink-0 px-0" aria-haspopup="dialog"
        aria-label={`${moreLabel}${moreCount > 0 ? `, đang lọc ${moreCount}` : ""}`} title={moreLabel} onClick={onMore}>
        <SlidersIcon className="size-5" />
        {moreCount > 0 && (
          <span aria-hidden className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-lacquer text-caption font-bold leading-none text-title-on-wood">
            {moreCount}
          </span>
        )}
      </Button>
      )}
    </div>
  );
}

export interface PhoneHeroTileProps {
  id: string;
  name: string;
  element: Element;
  profession: Profession;
  /** Dòng phụ dưới tên (ví dụ "Cấp 12", "Máu 40%"). */
  meta?: ReactNode;
  /** Góc phải trên (ví dụ ★ khắc hệ). */
  badge?: ReactNode;
  disabled?: boolean;
  /** Lý do không chọn được: hiện khóa góc trái, đọc trong nhãn. */
  reason?: string | null;
  selected?: boolean;
  onClick: () => void;
}

/** Một ô chân dung trong lưới 4 cột. */
export function PhoneHeroTile({ id, name, element, profession, meta, badge, disabled, reason, selected, onClick }: PhoneHeroTileProps) {
  return (
    <li>
      <button type="button" disabled={disabled} title={reason ?? name} aria-pressed={selected}
        aria-label={`${name}, ${ELEMENT_NAME[element]}, ${PROFESSION_NAME[profession]}${reason ? `, ${reason.toLowerCase()}` : ""}`}
        onClick={onClick}
        className={cn(
          "relative flex w-full flex-col items-center gap-0.5 rounded-lg border p-1 text-center transition hover:border-frame-line disabled:opacity-40",
          selected ? "border-frame-gold bg-black/40" : "border-transparent",
        )}>
        <Portrait id={id} element={element} profession={profession} className="size-14" />
        {badge && <span className="absolute right-0.5 top-0.5">{badge}</span>}
        {reason && <LockIcon aria-hidden className="absolute left-1 top-1 size-4 text-on-wood-soft" />}
        <span className="w-full truncate text-caption font-semibold">{name}</span>
        {meta ? <span className="w-full truncate text-caption text-on-wood-soft">{meta}</span> : <PhoneBuildIcons element={element} profession={profession} />}
      </button>
    </li>
  );
}

/** Lưới 4 cột cho các ô chân dung; rỗng thì một dòng nhắc. */
export function PhoneHeroGrid({ label, empty, children }: { label: string; empty?: string | false; children: ReactNode }) {
  if (empty) return <p className="py-6 text-center text-sm text-on-wood-soft">{empty}</p>;
  return <ul aria-label={label} className="grid grid-cols-4 gap-1.5">{children}</ul>;
}

export interface TeamStripMember {
  id: string;
  name: string;
  element: Element;
  profession: Profession;
}

/**
 * Dải đội ở màn chính (Shan chọn 16/12/2026, "nội dung chính + dải đội"): một hàng chân dung đội đã chọn, bấm cả dải mở
 * màn chọn đội toàn phần. Ô trống hiện viền chờ để biết còn thiếu bao nhiêu.
 */
export function PhoneTeamStrip({ label, members, slots, onOpen, action = "Chọn đội", disabled }: {
  label: string;
  members: readonly TeamStripMember[];
  /** Tổng số ô (gồm ô trống). */
  slots?: number;
  onOpen: () => void;
  action?: string;
  disabled?: boolean;
}) {
  const empty = Math.max(0, (slots ?? members.length) - members.length);
  return (
    <button type="button" onClick={onOpen} disabled={disabled} aria-haspopup="dialog"
      aria-label={`${label}: ${members.map((m) => m.name).join(", ") || "chưa chọn"}. ${action}`}
      className="ui-frame-inset flex w-full min-w-0 items-center gap-2 p-2 text-left disabled:opacity-60" data-testid="phone-team-strip">
      <span className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden">
        {members.map((m) => (
          <Portrait key={m.id} id={m.id} element={m.element} profession={m.profession} className="size-10 shrink-0" />
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <span key={`empty-${i}`} aria-hidden className="size-10 shrink-0 rounded-lg border border-dashed border-frame-line" />
        ))}
      </span>
      <span className="shrink-0 rounded-control border border-frame-line px-3 py-2 text-sm font-semibold text-title-on-wood">{action}</span>
    </button>
  );
}
