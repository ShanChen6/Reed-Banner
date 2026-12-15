"use client";

// Chọn nghề và hệ cho Đinh Bộ Lĩnh ở Đấu người (1vs1 và lượt chọn 3vs3): chip có biểu tượng thay cho hai ô thả xuống,
// kèm chân dung xem trước. Mục bị cấm (3vs3) hiện mờ, không bấm được.

import { ELEMENTS, MAIN_ID, PROFESSIONS, type Element, type Profession } from "@/core";
import { ChoiceChip, Select } from "@/components/ui";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { Portrait } from "../art/portraits";
import { ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";

export default function LeaderBuildPicker({
  element,
  profession,
  onChange,
  bannedElements = [],
  bannedProfessions = [],
  disabled = false,
  note,
  compact = false,
}: {
  element: Element;
  profession: Profession;
  onChange: (next: { element: Element; profession: Profession }) => void;
  bannedElements?: readonly Element[];
  bannedProfessions?: readonly Profession[];
  disabled?: boolean;
  note?: string;
  /** Cột hẹp (Thư Hùng ba cột, Shan 13/12/2026): chân dung trên, chip chỉ icon, tên đọc ở title và trình đọc màn hình. */
  compact?: boolean;
}) {
  return (
    <div className={compact ? "flex flex-col gap-3" : "flex flex-col gap-3 sm:flex-row sm:items-start"}>
      <div className={compact ? "flex shrink-0 items-center gap-3" : "flex shrink-0 items-center gap-3 sm:w-40 sm:flex-col sm:text-center"}>
        <Portrait id={MAIN_ID} element={element} profession={profession} className={compact ? "size-14 shrink-0" : "size-16 shrink-0 sm:size-20"} />
        <div className="min-w-0 text-sm">
          <p className="font-bold text-title-on-wood">Đinh Bộ Lĩnh</p>
          <p className="text-on-wood-soft">
            {PROFESSION_NAME[profession]}, {ELEMENT_NAME[element]}
          </p>
        </div>
      </div>
      {/* Điện thoại (Shan 16/12/2026): hai ô thả xuống thay hai hàng chip cho gọn chỗ; icon cạnh ô là mục đang chọn. */}
      <div className="grid grid-cols-2 gap-2 sm:hidden">
        <label className="flex min-w-0 items-center gap-1.5">
          <ProfessionIcon profession={profession} className="size-6 shrink-0" />
          <Select aria-label="Nghề của Đinh Bộ Lĩnh" className="flex-1" value={profession} disabled={disabled}
            onChange={(e) => onChange({ element, profession: e.target.value as Profession })}>
            {PROFESSIONS.map((p) => (
              <option key={p} value={p} disabled={bannedProfessions.includes(p)}>{PROFESSION_NAME[p]}{bannedProfessions.includes(p) ? " (cấm)" : ""}</option>
            ))}
          </Select>
        </label>
        <label className="flex min-w-0 items-center gap-1.5">
          <ElementIcon element={element} className="size-6 shrink-0" />
          <Select aria-label="Hệ của Đinh Bộ Lĩnh" className="flex-1" value={element} disabled={disabled}
            onChange={(e) => onChange({ element: e.target.value as Element, profession })}>
            {ELEMENTS.map((x) => (
              <option key={x} value={x} disabled={bannedElements.includes(x)}>{ELEMENT_NAME[x]}{bannedElements.includes(x) ? " (cấm)" : ""}</option>
            ))}
          </Select>
        </label>
        {note && <p className="col-span-2 text-caption text-on-wood-soft">{note}</p>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 max-sm:hidden">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Nghề của Đinh Bộ Lĩnh">
          {!compact && <span className="w-10 shrink-0 text-caption text-on-wood-soft">Nghề</span>}
          {PROFESSIONS.map((p) => {
            const banned = bannedProfessions.includes(p);
            return (
              <ChoiceChip key={p} selected={profession === p} disabled={disabled || banned} className={compact ? "min-w-10 px-2" : "gap-1"}
                aria-label={compact ? PROFESSION_NAME[p] : undefined}
                title={banned ? "Nghề này đã bị cấm" : compact ? PROFESSION_NAME[p] : undefined}
                onClick={() => onChange({ element, profession: p })}>
                <ProfessionIcon profession={p} className="size-4" />
                {!compact && <span className={banned ? "line-through" : undefined}>{PROFESSION_NAME[p]}</span>}
              </ChoiceChip>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Hệ của Đinh Bộ Lĩnh">
          {!compact && <span className="w-10 shrink-0 text-caption text-on-wood-soft">Hệ</span>}
          {ELEMENTS.map((e) => {
            const banned = bannedElements.includes(e);
            return (
              <ChoiceChip key={e} selected={element === e} disabled={disabled || banned} className={compact ? "min-w-10 px-2" : "gap-1"}
                aria-label={compact ? ELEMENT_NAME[e] : undefined}
                title={banned ? "Hệ này đã bị cấm" : compact ? ELEMENT_NAME[e] : undefined}
                onClick={() => onChange({ element: e, profession })}>
                <ElementIcon element={e} className="size-4" />
                {!compact && <span className={banned ? "line-through" : undefined}>{ELEMENT_NAME[e]}</span>}
              </ChoiceChip>
            );
          })}
        </div>
        {note && <p className="text-caption text-on-wood-soft">{note}</p>}
      </div>
    </div>
  );
}
