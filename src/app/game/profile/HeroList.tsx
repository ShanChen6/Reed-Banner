"use client";

// Vùng trái của tab Tướng quân: tìm, lọc, sắp xếp và lưới thẻ có vùng cuộn riêng. Trạng thái tìm/lọc/sắp xếp nằm ở
// Barracks để giữ nguyên khi đổi tab hay mở chi tiết trên điện thoại; ở đây chỉ hiển thị và báo thay đổi.

import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { ELEMENTS, PROFESSIONS, type Element, type Profession } from "@/core";
import { Select, XIcon } from "@/components/ui";
import { Pagination, useFitPageSize } from "@/components/ui/Pagination";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { useWarmPages } from "@/lib/warmImages";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { heroArtUrls, HeroPickCard } from "../art/HeroPickCard";
import { ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";
import {
  isFiltered,
  NO_FILTER,
  SORT_NAME,
  type RosterEntry,
  type RosterFilter,
  type RosterSort,
  type TeamFilter,
} from "./roster";
import { FilterGlyph, SearchGlyph, SortGlyph, TeamGlyph } from "./glyphs";

const TEAM_FILTER_NAME: Readonly<Record<Exclude<TeamFilter, "all">, string>> = {
  in: "Trong đội hình",
  out: "Ngoài đội hình",
};

/** Số tướng một trang khi danh sách không nằm trong khung cao cố định (điện thoại, máy tính bảng dọc): năm hàng ba cột. */
const HERO_PAGE = 15;
/** Danh sách đứng cạnh phần chi tiết trong khung cao cố định: số tướng mỗi trang tính theo chỗ trống, không cuộn. */
const SIDE_BY_SIDE = "(min-width: 1024px)";

const entryImages = (e: RosterEntry) => heroArtUrls(e.id);

const toggle = <T,>(list: readonly T[], v: T): T[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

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
  const [panel, setPanel] = useState(false);
  const panelId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  // Bảng lọc thả xuống nổi đè lên lưới (Shan 22/12/2026: không đẩy cả màn xuống); lọc chạy ngay khi bấm,
  // bấm ra ngoài hoặc Esc thì đóng.
  useEffect(() => {
    if (!panel) return;
    const close = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setPanel(false);
    };
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanel(false);
      barRef.current?.querySelector<HTMLButtonElement>("button[aria-controls]")?.focus();
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [panel]);
  const active = filter.elements.length + filter.professions.length + (filter.team === "all" ? 0 : 1);
  const selected = entries.find((e) => e.key === selectedKey) ?? null;
  const hiddenSelected = selected !== null && !shown.some((e) => e.key === selected.key);
  const focusKey = shown.some((e) => e.key === selectedKey) ? selectedKey : (shown[0]?.key ?? null);
  // Có thể có hàng chục tướng: chia trang để lưới không dài trên điện thoại. Đổi tướng đang chọn (kể cả chọn từ nơi
  // khác) thì mở trang có tướng đó; đổi lọc hoặc sắp xếp thì về trang có tướng đang chọn, không có thì trang đầu.
  // Shan 23/12/2026: trang cố định 15 tướng làm hàng cuối dở dang và phải cuộn. Trong khung cố định thì lấp đủ các hàng vừa chỗ.
  const fit = useMediaQuery(SIDE_BY_SIDE);
  const { areaRef, pageSize } = useFitPageSize(fit, HERO_PAGE);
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

  const chip = (label: string, onRemove: () => void, icon?: React.ReactNode) => (
    <li key={label}>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Bỏ lọc ${label}`}
        className="barracks-chip flex min-h-8 pointer-coarse:min-h-11 items-center gap-1.5 rounded-full px-3 text-sm"
      >
        {icon}
        {label}
        <XIcon className="size-3.5 opacity-80" />
      </button>
    </li>
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Bỏ hàng tiêu đề "Tướng quân 77" (Shan 22/12/2026): trùng với thẻ Tướng quân và dòng "77 / 77 tướng quân". */}
      {/* Điện thoại (Shan 19/12/2026): ô tìm, nút lọc và nút sắp xếp chung một hàng, hai nút chỉ còn icon. */}
      <div ref={barRef} className="ui-filter-sticky lg:relative lg:z-30 flex flex-wrap gap-2 max-sm:flex-nowrap">
        <label className="barracks-field relative flex min-h-10 pointer-coarse:min-h-11 min-w-0 basis-full items-center max-sm:basis-auto max-sm:flex-1">
          <SearchGlyph className="pointer-events-none absolute left-3 size-4 text-[var(--on-wood-soft)]" />
          <input
            type="search"
            value={filter.query}
            onChange={(e) => onFilter({ ...filter, query: e.target.value })}
            placeholder="Tìm theo tên…"
            aria-label="Tìm tướng quân theo tên, gõ có dấu hoặc không dấu"
            className="size-full min-h-10 pointer-coarse:min-h-11 rounded-lg bg-transparent pr-2 pl-9 text-[15px] text-on-wood outline-none placeholder:text-on-wood-soft"
          />
        </label>
        <div className="flex min-w-0 basis-full gap-2 max-sm:basis-auto max-sm:shrink-0">
          <button
            type="button"
            aria-expanded={panel}
            aria-controls={panelId}
            onClick={() => setPanel(!panel)}
            className={`barracks-btn flex min-h-10 pointer-coarse:min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-[15px] whitespace-nowrap ${panel ? "is-on" : ""} max-sm:px-0 max-sm:w-11`}
          >
            <FilterGlyph className="size-4" />
            <span className="max-sm:sr-only">Bộ lọc</span>
            {active > 0 && (
              <span className="rounded-full bg-[var(--frame-gold-hi)] px-1.5 text-caption font-bold text-primary-foreground tabular-nums">{active}</span>
            )}
          </button>
          <label className="relative flex min-w-0 flex-1 items-center barracks-sort max-sm:w-11 max-sm:flex-none max-sm:justify-center max-sm:rounded-lg">
            <SortGlyph className="pointer-events-none absolute left-2.5 z-10 size-4 text-[var(--on-wood-soft)] max-sm:static" />
            <Select
              value={sort}
              onChange={(e) => onSort(e.target.value as RosterSort)}
              aria-label="Sắp xếp tướng quân"
              className="w-full pl-8 text-[15px] max-sm:absolute max-sm:inset-0 max-sm:opacity-0"
            >
              {(Object.keys(SORT_NAME) as RosterSort[]).map((s) => (
                <option key={s} value={s}>
                  {SORT_NAME[s]}
                </option>
              ))}
            </Select>
          </label>
        </div>
        {panel && (
          <div id={panelId} role="group" aria-label="Bộ lọc tướng quân" className="ui-frame absolute top-full right-0 left-0 z-40 mt-1 flex flex-col gap-2 p-2.5 text-sm shadow-lg">
            <FilterRow label="Hệ">
              {ELEMENTS.map((el) => (
                <IconToggle
                  key={el}
                  on={filter.elements.includes(el)}
                  label={ELEMENT_NAME[el]}
                  onClick={() => onFilter({ ...filter, elements: toggle(filter.elements, el) })}
                >
                  <ElementIcon element={el} className="size-5" />
                </IconToggle>
              ))}
            </FilterRow>
            <FilterRow label="Nghề">
              {PROFESSIONS.map((p) => (
                <IconToggle
                  key={p}
                  on={filter.professions.includes(p)}
                  label={PROFESSION_NAME[p]}
                  onClick={() => onFilter({ ...filter, professions: toggle(filter.professions, p) })}
                >
                  <ProfessionIcon profession={p} className="size-5" />
                </IconToggle>
              ))}
            </FilterRow>
            <FilterRow label="Đội">
              {(["all", "in", "out"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={filter.team === t}
                  onClick={() => onFilter({ ...filter, team: t })}
                  className={`barracks-btn min-h-9 pointer-coarse:min-h-11 rounded-lg px-3 ${filter.team === t ? "is-on" : ""}`}
                >
                  {t === "all" ? "Tất cả" : TEAM_FILTER_NAME[t]}
                </button>
              ))}
            </FilterRow>
            {active > 0 && (
              <button
                type="button"
                onClick={() => onFilter({ ...filter, elements: [], professions: [], team: "all" })}
                className="self-end min-h-8 pointer-coarse:min-h-11 rounded-lg px-2 text-sm text-[var(--frame-gold-hi)] underline-offset-2 hover:underline"
              >
                Xóa lọc
              </button>
            )}
          </div>
        )}
      </div>

      {isFiltered(filter) && (
        <ul className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="Bộ lọc đang áp dụng">
          {filter.query.trim() !== "" && chip(`“${filter.query.trim()}”`, () => onFilter({ ...filter, query: "" }))}
          {filter.elements.map((el: Element) =>
            chip(
              ELEMENT_NAME[el],
              () => onFilter({ ...filter, elements: filter.elements.filter((x) => x !== el) }),
              <ElementIcon element={el} className="size-4" />,
            ),
          )}
          {filter.professions.map((p: Profession) =>
            chip(
              PROFESSION_NAME[p],
              () => onFilter({ ...filter, professions: filter.professions.filter((x) => x !== p) }),
              <ProfessionIcon profession={p} className="size-4" />,
            ),
          )}
          {filter.team !== "all" && chip(TEAM_FILTER_NAME[filter.team], () => onFilter({ ...filter, team: "all" }))}
          <li>
            <button type="button" onClick={() => onFilter(NO_FILTER)} className="min-h-8 pointer-coarse:min-h-11 rounded-lg px-2 text-sm text-[var(--frame-gold-hi)] underline-offset-2 hover:underline">
              Xóa tất cả
            </button>
          </li>
        </ul>
      )}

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
            <span className="text-caption text-on-wood-soft tabular-nums">Trang {current + 1}/{pages}</span>
          </Pagination>
        )}
      </div>
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="w-11 shrink-0 pt-2 text-[var(--on-wood-soft)]">{label}</span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function IconToggle({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`barracks-btn flex size-9 items-center justify-center rounded-lg ${on ? "is-on" : ""}`}
    >
      {children}
    </button>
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
