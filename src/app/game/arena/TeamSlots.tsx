"use client";

// Đội hình là các ô tranh lớn; bấm ô thì mở bảng chọn tướng gần kín màn (Shan chọn 24/12/2026: cột chọn tướng cạnh đội hình
// chỉ còn chỗ cho một, hai tướng mỗi trang). Dùng ở hai Tháp, Trấn Ải, Phá Doanh.

import { useState, type ComponentProps, type ReactNode } from "react";
import type { Element, Profession } from "@/core";
import { FrameDialog } from "@/components/game-ui";
import { HeroArt, HeroBuildBadges } from "../art/HeroPickCard";
import HeroGrid from "./HeroGrid";
import { pickHero } from "./teamSlots";

export interface SlotHero {
  readonly id: string;
  readonly name: string;
  readonly element?: Element;
  readonly profession?: Profession;
}

/** Một ô đội hình: tranh bán thân phủ kín ô, tên và `meta` ở dải dưới; chưa có tướng thì là ô viền đứt có dấu cộng. */
export function HeroSlot({ hero, meta, empty = "Chọn tướng", leader = false, badge, label, disabled, onClick }: {
  hero: SlotHero | null;
  /** Dòng nhỏ dưới tên: cấp, vai trò. */
  meta?: ReactNode;
  /** Chữ trong ô trống. */
  empty?: string;
  leader?: boolean;
  /** Dấu ở góc phải trên (★ khắc địch). */
  badge?: ReactNode;
  /** Lời đọc cho trình đọc màn hình. */
  label: string;
  disabled?: boolean;
  /** Bỏ trống: ô chỉ để xem. */
  onClick?: () => void;
}) {
  const state = leader ? "leader" : hero ? "filled" : "empty";
  const body = hero ? (
    <>
      <span className="ui-lineup__art"><HeroArt id={hero.id} element={hero.element} profession={hero.profession} /></span>
      {hero.element && hero.profession && <HeroBuildBadges element={hero.element} profession={hero.profession} />}
      {badge && <span className="ui-lineup__badge">{badge}</span>}
      <span className="ui-lineup__caption">
        <strong className="ui-lineup__name">{hero.name}</strong>
        {meta && <span className="ui-lineup__meta">{meta}</span>}
      </span>
    </>
  ) : (
    <>
      <span aria-hidden className="ui-lineup__plus">+</span>
      <span className="ui-lineup__meta">{empty}</span>
    </>
  );
  if (!onClick) return <div className="ui-lineup__slot" data-state={state} data-art={hero ? "" : undefined}>{body}</div>;
  return (
    <button type="button" aria-haspopup="dialog" aria-label={label} title={label} disabled={disabled} onClick={onClick}
      className="ui-lineup__slot" data-state={state} data-art={hero ? "" : undefined}>
      {body}
    </button>
  );
}

/** Ô nào đang mở bảng chọn. Chọn đủ đội thì bảng tự đóng; rút bớt người thì bảng ở lại, tướng bấm kế tiếp vào ô vừa trống. */
export function useTeamPicker(team: readonly string[], max: number, onChange: (next: readonly string[]) => void) {
  const [slot, setSlot] = useState<number | null>(null);
  return {
    open: slot !== null,
    openSlot: setSlot,
    close: () => setSlot(null),
    pick: (id: string) => {
      const next = pickHero(team, slot ?? team.length, id, max);
      onChange(next);
      setSlot(next.length >= max ? null : next.length);
    },
  };
}

/** Bảng chọn tướng gần kín màn: một hàng lọc và lưới tự chia trang theo chỗ trống. `small`: hộp thường, cho danh sách vài người. */
export function HeroPickDialog({ open, title, onClose, footer, small = false, ...grid }: {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  small?: boolean;
} & Omit<ComponentProps<typeof HeroGrid>, "fit" | "selected"> & { readonly selected?: string | null }) {
  return (
    <FrameDialog open={open} tall={!small} title={title} onClose={onClose} footer={footer}>
      <HeroGrid {...grid} selected={grid.selected ?? null} fit={small ? false : "always"} />
    </FrameDialog>
  );
}
