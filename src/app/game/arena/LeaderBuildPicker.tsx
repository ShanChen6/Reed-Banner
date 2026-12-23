"use client";

// Chọn nghề và hệ cho Đinh Bộ Lĩnh ở Đấu người (1vs1 và lượt chọn 3vs3): chân dung xem trước và hai ô thả xuống (Shan
// 24/12/2026: hiện hết chip làm thẻ dài, phải cuộn). Mục bị cấm (3vs3) hiện mờ, không bấm được.

import { MAIN_ID, type Element, type Profession } from "@/core";
import { ElementDropdown, ProfessionDropdown } from "../art/KindDropdown";
import { Portrait } from "../art/portraits";

export default function LeaderBuildPicker({ element, profession, onChange, bannedElements = [], bannedProfessions = [], disabled = false, note }: {
  element: Element;
  profession: Profession;
  onChange: (next: { element: Element; profession: Profession }) => void;
  bannedElements?: readonly Element[];
  bannedProfessions?: readonly Profession[];
  disabled?: boolean;
  note?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <Portrait id={MAIN_ID} element={element} profession={profession} className="size-14 shrink-0 tab-land:size-11" />
        <p className="min-w-0 truncate text-sm font-bold text-title-on-wood">Đinh Bộ Lĩnh</p>
      </div>
      {/* Hai ô nằm hàng riêng để cột hẹp vẫn đọc đủ tên nghề, tên hệ. */}
      <div className="grid grid-cols-2 gap-2">
        <ProfessionDropdown label="Nghề của Đinh Bộ Lĩnh" allLabel={null} showLabel value={profession} banned={bannedProfessions} disabled={disabled}
          onChange={(p) => p && onChange({ element, profession: p })} />
        <ElementDropdown label="Hệ của Đinh Bộ Lĩnh" allLabel={null} showLabel alignEnd value={element} banned={bannedElements} disabled={disabled}
          onChange={(e) => e && onChange({ element: e, profession })} />
      </div>
      {note && <p className="text-caption text-on-wood-soft">{note}</p>}
    </div>
  );
}
