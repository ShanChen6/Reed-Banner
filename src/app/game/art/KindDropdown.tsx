"use client";

// Dropdown hệ, nghề bằng icon (Shan 16/12/2026): nút hiện icon mục đang chọn, bảng hai cột icon kèm tên. Mục "mọi hệ",
// "mọi nghề" là icon tổng hợp. Dùng cho bộ lọc tướng lẫn chọn hệ nghề Đinh Bộ Lĩnh (allLabel={null}).

import { ELEMENTS, PROFESSIONS, type Element, type Profession } from "@/core";
import { IconDropdown } from "@/components/ui/IconDropdown";
import { ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";
import { ElementIcon, ProfessionIcon } from "./icons";

const ALL = "all" as const;

/** Dropdown hệ bằng icon; mục đầu "Mọi hệ" là icon hệ tổng hợp (Shan 16/12/2026). */
export function ElementDropdown({ value, onChange, label = "Lọc theo hệ", elements = ELEMENTS, className, alignEnd, showLabel, allLabel = "Mọi hệ", banned, disabled, uiSize, floating }: {
  value: Element | null;
  onChange: (next: Element | null) => void;
  label?: string;
  elements?: readonly Element[];
  className?: string;
  alignEnd?: boolean;
  showLabel?: boolean;
  /** null: không có mục "Mọi hệ" (chọn bắt buộc một hệ). */
  allLabel?: string | null;
  banned?: readonly Element[];
  disabled?: boolean;
  uiSize?: "sm" | "md";
  floating?: boolean;
}) {
  const options = [
    ...(allLabel === null ? [] : [{ value: ALL, label: allLabel, icon: <ElementIcon element="tongHop" /> }]),
    ...elements.map((e) => ({ value: e as Element | typeof ALL, label: ELEMENT_NAME[e], icon: <ElementIcon element={e} />, disabled: banned?.includes(e) })),
  ];
  return <IconDropdown label={label} value={value ?? ALL} options={options} onChange={(v) => onChange(v === ALL ? null : (v as Element))} className={className} alignEnd={alignEnd} showLabel={showLabel} disabled={disabled} uiSize={uiSize} floating={floating} />;
}

/** Dropdown nghề bằng icon; mục đầu "Mọi nghề" là icon nghề tổng hợp. */
export function ProfessionDropdown({ value, onChange, label = "Lọc theo nghề", professions = PROFESSIONS, className, alignEnd, showLabel, allLabel = "Mọi nghề", banned, disabled, uiSize, floating }: {
  value: Profession | null;
  onChange: (next: Profession | null) => void;
  label?: string;
  professions?: readonly Profession[];
  className?: string;
  alignEnd?: boolean;
  showLabel?: boolean;
  allLabel?: string | null;
  banned?: readonly Profession[];
  disabled?: boolean;
  uiSize?: "sm" | "md";
  floating?: boolean;
}) {
  const options = [
    ...(allLabel === null ? [] : [{ value: ALL, label: allLabel, icon: <ProfessionIcon profession="tongHop" /> }]),
    ...professions.map((p) => ({ value: p as Profession | typeof ALL, label: PROFESSION_NAME[p], icon: <ProfessionIcon profession={p} />, disabled: banned?.includes(p) })),
  ];
  return <IconDropdown label={label} value={value ?? ALL} options={options} onChange={(v) => onChange(v === ALL ? null : (v as Profession))} className={className} alignEnd={alignEnd} showLabel={showLabel} disabled={disabled} uiSize={uiSize} floating={floating} />;
}
