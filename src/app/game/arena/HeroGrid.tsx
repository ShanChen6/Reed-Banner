"use client";

// Lưới tướng có tìm tên, lọc theo hệ và nghề, cắt trang: dùng cho lượt cấm và lượt chọn ở Đấu người 3vs3, và chia hai
// đạo quân ở Viễn Chinh.

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { Element, Profession } from "@/core";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { DESKTOP_FIT_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { cn } from "@/lib/cn";
import { FrameDialog } from "@/components/game-ui";
import { Button, Input } from "@/components/ui";
import { SlidersIcon } from "@/components/ui/icons";
import { HERO_PICK_GRID, heroArtUrls, HeroPickCard } from "../art/HeroPickCard";
import { HeroFilterBar, HeroFilterRow, filterHeroes, useHeroFilter } from "./HeroFilterBar";

export interface HeroGridItem {
  readonly id: string;
  readonly name: string;
  readonly element?: Element;
  readonly profession?: Profession;
  readonly level?: number;
  /** Lý do không chọn được; có thì thẻ mờ và không bấm được. */
  readonly blocked?: string | null;
  /** Tướng đổi được hệ và nghề (Đinh Bộ Lĩnh): khớp mọi bộ lọc hệ, nghề. */
  readonly anyBuild?: boolean;
}

const heroImages = (h: HeroGridItem) => heroArtUrls(h.id);

export default function HeroGrid({
  items,
  selected,
  onSelect,
  label,
  pageSize = 12,
  disabled = false,
  isSelected,
  badge,
  cardStyle,
  extraFilter,
  gridClassName,
  fit = false,
  note,
}: {
  items: readonly HeroGridItem[];
  selected: string | null;
  /** `filter` là hệ, nghề đang lọc lúc bấm, để tướng đổi được bộ (anyBuild) lấy theo. */
  onSelect: (id: string, filter: { readonly element: Element | "all"; readonly profession: Profession | "all" }) => void;
  label: string;
  pageSize?: number;
  disabled?: boolean;
  /** Chọn nhiều: thay cho `selected`. */
  isSelected?: (id: string) => boolean;
  /** Nhãn ở góc phải thẻ (ví dụ đạo quân đang chứa tướng). */
  badge?: (id: string) => ReactNode;
  cardStyle?: (id: string) => CSSProperties | undefined;
  /** Bộ lọc riêng của màn, nằm trên hàng lọc hệ; `matches` lọc thêm danh sách. */
  extraFilter?: { readonly node: ReactNode; readonly matches: (id: string) => boolean };
  /** Lớp thêm cho lưới; số cột tự chia theo bề rộng (thẻ chữ nhật tối thiểu 6.25rem). */
  gridClassName?: string;
  /** Từ 1280px ("always": mọi cỡ màn, như trong hộp thoại cao cố định) lưới lấp phần còn lại của khung cha và số tướng mỗi
   *  trang tính theo chỗ trống. Màn có bộ lọc riêng (`extraFilter`) thì cả bộ lọc vào hộp Lọc để lưới đủ chỗ. */
  fit?: boolean | "always";
  /** Lời báo cuối hàng đếm tướng: hiện ra hay mất đi không đẩy lưới xê dịch. */
  note?: ReactNode;
}) {
  const matches = extraFilter?.matches;
  const [filter, updateFilter] = useHeroFilter();
  const { element, profession } = filter;
  const shown = useMemo(
    () => filterHeroes(items, filter.query, element, profession).filter((h) => !matches || matches(h.id)),
    [items, filter.query, element, profession, matches],
  );
  const wide = useMediaQuery(DESKTOP_FIT_QUERY);
  const always = fit === "always";
  const fitting = always || (wide && !!fit);
  const { areaRef, pageSize: size } = useFitPageSize(fitting, pageSize);
  const paged = usePagedItems(shown, size, 0, heroImages);
  // Đổi bộ lọc thì về trang đầu.
  const setFilter = (patch: Parameters<typeof updateFilter>[0]) => { updateFilter(patch); paged.setPage(0); };
  const [filterOpen, setFilterOpen] = useState(false);
  return (
    <div className={cn("flex flex-col gap-2", always ? "flex-1" : fit && "xl:min-h-0 xl:flex-1")} role="group" aria-label={label}>
      {fitting && extraFilter ? (
        <div className="flex gap-2">
          <Input type="search" aria-label="Tìm tướng theo tên" placeholder="Tìm tên tướng…" value={filter.query}
            onChange={(e) => setFilter({ query: e.currentTarget.value })} className="min-h-11 flex-1" />
          <Button variant="secondary" type="button" className="min-h-11 min-w-11 px-0" aria-haspopup="dialog"
            aria-label="Lọc tướng" title="Lọc tướng" onClick={() => setFilterOpen(true)}>
            <SlidersIcon className="size-5" />
          </Button>
          <FrameDialog open={filterOpen} title="Lọc tướng" onClose={() => setFilterOpen(false)}>
            <HeroFilterBar filter={filter} onChange={setFilter} extra={extraFilter.node} search={false} />
          </FrameDialog>
        </div>
      ) : (
        <>
          <HeroFilterRow filter={filter} onChange={setFilter} />
          {extraFilter?.node}
        </>
      )}
      <p className="text-caption text-on-wood-soft" role="status">
        {shown.length === items.length ? `${items.length} tướng` : `${shown.length}/${items.length} tướng khớp bộ lọc`}
        {note}
      </p>
      {shown.length === 0 ? (
        <p className="py-4 text-center text-sm text-on-wood-soft">Không có tướng khớp bộ lọc.</p>
      ) : (
        <div ref={fit ? areaRef : undefined} className={cn("contents", always ? "block min-h-40 flex-1 overflow-hidden [contain:size]" : fit && "xl:block xl:min-h-0 xl:flex-1 xl:overflow-hidden")}>
        <div {...paged.listProps} style={fitting ? undefined : paged.listProps.style} className={cn(HERO_PICK_GRID, gridClassName)}>
          {paged.pageItems.map((h) => (
            <HeroPickCard
              key={h.id}
              id={h.id}
              name={h.name}
              element={h.element}
              profession={h.profession}
              level={h.level}
              selected={isSelected ? isSelected(h.id) : selected === h.id}
              style={cardStyle?.(h.id)}
              disabled={disabled || !!h.blocked}
              title={h.blocked ?? undefined}
              note={h.blocked}
              badge={badge?.(h.id)}
              onClick={() => onSelect(h.id, { element, profession })}
            />
          ))}
        </div>
        </div>
      )}
      <PageControls paged={paged} always={fitting} label={`Phân trang ${label.toLowerCase()}`} />
    </div>
  );
}
