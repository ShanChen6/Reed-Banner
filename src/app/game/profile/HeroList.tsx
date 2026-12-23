"use client";

// Vùng trái của tab Tướng quân: tìm, lọc, sắp xếp và lưới thẻ có vùng cuộn riêng. Trạng thái tìm/lọc/sắp xếp nằm ở
// Barracks để giữ nguyên khi đổi tab hay mở chi tiết trên điện thoại; ở đây chỉ hiển thị và báo thay đổi.

import { useRef, useState, type KeyboardEvent, type Ref } from "react";
import { IconDropdown } from "@/components/ui/IconDropdown";
import { PageCount, Pagination, useFitPageSize } from "@/components/ui/Pagination";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { useListMemory } from "@/lib/listMemory";
import { useWarmPages } from "@/lib/warmImages";
import { HeroFilterRow } from "../arena/HeroFilterBar";
import { heroArtUrls, HeroPickCard } from "../art/HeroPickCard";
import {
  isFiltered,
  NO_FILTER,
  SORT_NAME,
  type RosterEntry,
  type RosterFilter,
  type RosterSort,
} from "./roster";
import { SortGlyph, TeamGlyph } from "./glyphs";

const SORT_ICON: Readonly<Record<RosterSort, React.ReactNode>> = {
  team: <TeamGlyph className="p-0.5" />,
  levelDesc: <SortGlyph className="p-0.5" />,
  levelAsc: <SortGlyph className="-scale-y-100 p-0.5" />,
  name: <span className="grid place-items-center font-serif text-sm font-bold">A</span>,
};

/** Số tướng một trang khi danh sách không nằm trong khung cao cố định (điện thoại, máy tính bảng dọc): năm hàng ba cột. */
const HERO_PAGE = 15;
/** Danh sách đứng cạnh phần chi tiết trong khung cao cố định: số tướng mỗi trang tính theo chỗ trống, không cuộn. */
const SIDE_BY_SIDE = "(min-width: 1024px)";

const entryImages = (e: RosterEntry) => heroArtUrls(e.id);

export default function HeroList({
  entries,
  shown,
  filter,
  onFilter,
  sort,
  onSort,
  selectedKey,
  onSelect,
  scrollRef,
}: {
  /** Mọi tướng quân đã có. */
  entries: readonly RosterEntry[];
  /** Kết quả sau lọc và sắp xếp. */
  shown: readonly RosterEntry[];
  filter: RosterFilter;
  onFilter: (f: RosterFilter) => void;
  sort: RosterSort;
  onSort: (s: RosterSort) => void;
  selectedKey: string | null;
  onSelect: (e: RosterEntry) => void;
  scrollRef?: Ref<HTMLDivElement>;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const selected = entries.find((e) => e.key === selectedKey) ?? null;
  const hiddenSelected = selected !== null && !shown.some((e) => e.key === selected.key);
  const focusKey = shown.some((e) => e.key === selectedKey) ? selectedKey : (shown[0]?.key ?? null);
  // Có thể có hàng chục tướng: chia trang để lưới không dài trên điện thoại. Đổi tướng đang chọn (kể cả chọn từ nơi
  // khác) thì mở trang có tướng đó; đổi lọc hoặc sắp xếp thì về trang có tướng đang chọn, không có thì trang đầu.
  // Shan 23/12/2026: trang cố định 15 tướng làm hàng cuối dở dang và phải cuộn. Trong khung cố định thì lấp đủ các hàng vừa chỗ.
  const fit = useMediaQuery(SIDE_BY_SIDE);
  const { areaRef, pageSize } = useFitPageSize(fit, HERO_PAGE);
  useListMemory("barracks", entries.length, pageSize);
  const selectedAt = shown.findIndex((e) => e.key === selectedKey);
  const pageOfSelected = selectedAt >= 0 ? Math.floor(selectedAt / pageSize) : 0;
  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const [page, setPage] = useState(pageOfSelected);
  const signature = `${pageSize}|${selectedKey ?? ""}|${shown.map((e) => e.key).join(",")}`;
  const [seen, setSeen] = useState(signature);
  if (seen !== signature) {
    setSeen(signature);
    setPage(pageOfSelected);
  }
  const current = Math.min(page, pages - 1);
  useWarmPages(shown, current, pageSize, entryImages);
  const visible = shown.slice(current * pageSize, (current + 1) * pageSize);

  // Lưới dùng roving tabindex: Tab vào một thẻ, mũi tên đi trong lưới, Home/End về đầu/cuối.
  const onGridKey = (ev: KeyboardEvent<HTMLUListElement>) => {
    const buttons = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-key]") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const cols = Math.max(
      1,
      getComputedStyle(listRef.current!).gridTemplateColumns.split(" ").filter(Boolean).length,
    );
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
    let next = at;
    if (ev.key in step) next = Math.min(buttons.length - 1, Math.max(0, at + step[ev.key]!));
    else if (ev.key === "Home") next = 0;
    else if (ev.key === "End") next = buttons.length - 1;
    else return;
    ev.preventDefault();
    buttons[next]?.focus();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Bỏ hàng tiêu đề "Tướng quân 77" (Shan 22/12/2026): trùng với thẻ Tướng quân và dòng "77 / 77 tướng quân".
          Hàng lọc dùng chung với mọi màn chọn tướng (Shan 23/12/2026); lọc theo đội đã bỏ vì sắp xếp "Đội hình trước" thay được. */}
      <HeroFilterRow className="ui-filter-sticky lg:relative lg:z-30" filter={filter}
        onChange={(patch) => onFilter({ ...filter, ...patch })}
        extra={
          <IconDropdown alignEnd showLabel className="hero-filter__pick" label="Sắp xếp tướng quân" value={sort} onChange={onSort}
            options={(Object.keys(SORT_NAME) as RosterSort[]).map((s) => ({ value: s, label: SORT_NAME[s], icon: SORT_ICON[s] }))} />
        } />

      <p className="mt-2 px-1 text-sm text-[var(--on-wood-soft)]" aria-live="polite">
        <span className="font-semibold text-on-wood tabular-nums">{shown.length}</span> / {entries.length} tướng quân
      </p>

      {hiddenSelected && (
        <p role="status" className="barracks-inset mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg px-3 py-2 text-sm">
          <span className="min-w-0 flex-1">
            Đang xem <b className="text-title-on-wood">{selected.name}</b>, không khớp bộ lọc nên không có trong danh sách.
          </span>
          <button type="button" onClick={() => onFilter(NO_FILTER)} className="text-[var(--frame-gold-hi)] underline-offset-2 hover:underline">
            Bỏ lọc
          </button>
        </p>
      )}

      <div ref={scrollRef} className="mt-2 flex min-h-0 flex-1 flex-col" tabIndex={-1}>
        {shown.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-[15px] text-[var(--on-wood-soft)]">
            <p>{entries.length === 0 ? "Chưa có tướng quân nào." : "Không tìm thấy tướng quân phù hợp."}</p>
            {isFiltered(filter) && (
              <button type="button" onClick={() => onFilter(NO_FILTER)} className="barracks-btn min-h-10 pointer-coarse:min-h-11 rounded-lg px-4">
                Xóa bộ lọc
              </button>
            )}
          </div>
        ) : (
          <div ref={areaRef} className="lg:min-h-0 lg:flex-1 lg:overflow-hidden">
          <ul
            ref={listRef}
            aria-label="Danh sách tướng quân"
            data-list="barracks"
            onKeyDown={onGridKey}
            className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2 pb-1 max-sm:grid-cols-3 max-sm:gap-1.5"
          >
            {visible.map((e) => (
              <li key={e.key}>
                <HeroCard entry={e} selected={e.key === selectedKey} tabbable={e.key === focusKey} onClick={() => onSelect(e)} />
              </li>
            ))}
          </ul>
          </div>
        )}
        {(pages > 1 || fit) && (
          <Pagination
            label="Trang tướng quân"
            className="shrink-0 pt-3"
            hasPrevious={current > 0}
            hasNext={current < pages - 1}
            onPrevious={() => setPage(current - 1)}
            onNext={() => setPage(current + 1)}
          >
            <PageCount page={current} pages={pages} />
          </Pagination>
        )}
      </div>
    </div>
  );
}

/** Thẻ tướng Doanh Trại: thẻ chọn tướng dùng chung (HeroPickCard), góc phải có dấu đội hình khi tướng đang ra trận. */
export function HeroCard({
  entry,
  selected,
  tabbable,
  onClick,
}: {
  entry: RosterEntry;
  selected: boolean;
  tabbable: boolean;
  onClick: () => void;
}) {
  const status = entry.team === 0 ? "Chủ tướng" : entry.team !== null ? "Đang trong đội hình" : null;
  return (
    <HeroPickCard
      id={entry.id}
      name={entry.name}
      element={entry.element}
      profession={entry.profession}
      level={entry.level}
      selected={selected}
      status={status}
      tabIndex={tabbable ? 0 : -1}
      dataKey={entry.key}
      onClick={onClick}
      badge={status ? <span title={status}><TeamGlyph className="size-3.5" /></span> : undefined}
    />
  );
}
