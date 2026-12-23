"use client";

// Bộ lọc tướng dùng chung cho mọi màn, để người chơi học một lần dùng mọi nơi.

import { useState, type ReactNode } from "react";
import type { Profession } from "@/core";
import { Input } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ElementDropdown, ProfessionDropdown } from "../art/KindDropdown";
import type { HeroFilter } from "./heroFilter";

export { filterHeroes, type HeroFilter } from "./heroFilter";

/** Trạng thái bộ lọc (tên, hệ, nghề). */
export function useHeroFilter() {
  const [filter, setFilter] = useState<HeroFilter>({ query: "", element: "all", profession: "all" });
  const update = (patch: Partial<HeroFilter>) => setFilter((f) => ({ ...f, ...patch }));
  return [filter, update] as const;
}

/**
 * Bộ lọc tướng DUY NHẤT của game (Shan chọn 23/12/2026): một hàng gồm ô tìm tên, ô thả xuống nghề, ô thả xuống hệ. Màn
 * có lọc riêng (đạo quân, sắp xếp, khắc địch) đặt thêm ô thả xuống cùng kiểu qua `extra`. Hàng hẹp (điện thoại, cột bên)
 * thì các ô chỉ còn icon, tên mục đọc ở nhãn và title.
 */
export function HeroFilterRow({ filter, onChange, extra, professions, className }: {
  filter: HeroFilter;
  onChange: (patch: Partial<HeroFilter>) => void;
  extra?: ReactNode;
  /** Chỉ liệt kê các nghề này (ví dụ nghề của tướng đang có). */
  professions?: readonly Profession[];
  className?: string;
}) {
  return (
    <div role="group" aria-label="Bộ lọc tướng" className={cn("hero-filter @container", className)}>
      <div className="flex items-center gap-2 @max-xs:gap-1.5">
        <Input type="search" aria-label="Tìm tướng theo tên, gõ có dấu hoặc không dấu" placeholder="Tìm tên…" value={filter.query}
          onChange={(e) => onChange({ query: e.currentTarget.value })} className="min-h-11 min-w-0 flex-1 max-sm:px-2.5" />
        <ProfessionDropdown showLabel className="hero-filter__pick" professions={professions} value={filter.profession === "all" ? null : filter.profession}
          onChange={(p) => onChange({ profession: p ?? "all" })} alignEnd />
        <ElementDropdown showLabel className="hero-filter__pick" value={filter.element === "all" ? null : filter.element}
          onChange={(e) => onChange({ element: e ?? "all" })} alignEnd />
        {extra}
      </div>
    </div>
  );
}
