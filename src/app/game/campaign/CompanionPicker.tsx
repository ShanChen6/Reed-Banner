"use client";

// Chọn hai người đi cùng trước trận Bình Loạn. Bể nhân vật sẽ lớn nên có tìm tên (bỏ dấu), lọc hệ/nghề, lọc "khắc
// thủ lĩnh địch", và chỉ hiện hai hàng đầu khi chưa lọc. Người đang chọn luôn đứng đầu để không bị lọc mất.
// Không dùng cuộn lồng (Shan không muốn cuộn trong thẻ): danh sách dài thì cắt trang như mẫu /demo/ui.

import { useState } from "react";
import { companionById, type Element } from "@/core";
import { ChoiceChip, choiceVariants } from "@/components/ui";
import { PageControls, usePagedItems } from "@/components/ui/Pagination";
import { filterHeroes, HeroFilterRow, useHeroFilter, type HeroFilter } from "../arena/HeroFilterBar";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { Portrait } from "../art/portraits";
import { ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";

/** Số thẻ mỗi trang (khoảng hai hàng ở màn rộng). */
const PAGE = 12;

export default function CompanionPicker({
  owned,
  team,
  max = 2,
  marks = [],
  onToggle,
  labelId,
  pageSize = PAGE,
  narrow = false,
  levels = {},
  suggestLevel,
}: {
  owned: readonly string[];
  team: readonly string[];
  max?: number;
  /** Hệ khắc thủ lĩnh đối phương: đánh dấu ★ và có nút lọc riêng. */
  marks?: readonly Element[];
  onToggle: (id: string) => void;
  labelId: string;
  /** Số người mỗi trang; cột hẹp (Bày trận) dùng ít hơn để khỏi kéo dài trang. */
  pageSize?: number;
  /** Cột hẹp: thẻ nhỏ hơn để vừa hai cột. */
  narrow?: boolean;
  /** Cấp của từng người (theo hồ sơ); có thì hiện "Cấp N" và xếp người cấp cao lên trước. */
  levels?: Readonly<Record<string, number>>;
  /** Cấp gợi ý của màn: cấp dưới mức này hiện màu cảnh báo. */
  suggestLevel?: number;
}) {
  const [filter, updateFilter] = useHeroFilter();
  const [counterOnly, setCounterOnly] = useState(false);

  const people = owned.flatMap((id) => {
    const c = companionById(id);
    return c ? [c] : [];
  });
  const professions = [...new Set(people.map((c) => c.profession))];
  const match = filterHeroes(people, filter.query, filter.element, filter.profession).filter((c) => !counterOnly || marks.includes(c.element));
  const filtered = filter.query.trim() !== "" || filter.element !== "all" || filter.profession !== "all" || counterOnly;
  // Người đang chọn lên đầu (kể cả khi bộ lọc loại họ), rồi tới hệ khắc địch, rồi theo thứ tự có sẵn.
  const chosen = team.flatMap((id) => {
    const c = companionById(id);
    return c ? [c] : [];
  });
  const rest = match
    .filter((c) => !team.includes(c.id))
    .sort(
      (a, b) =>
        Number(marks.includes(b.element)) - Number(marks.includes(a.element)) ||
        (levels[b.id] ?? 0) - (levels[a.id] ?? 0),
    );
  const list = [...chosen, ...rest];
  const paged = usePagedItems(list, pageSize);
  const shown = paged.pageItems;
  // Đổi bộ lọc thì về trang đầu.
  const setFilter = (patch: Partial<HeroFilter>) => { updateFilter(patch); paged.setPage(0); };

  return (
    <div className="flex flex-col gap-2">
      <HeroFilterRow filter={filter} onChange={setFilter} professions={professions}
        extra={marks.length > 0 && (
          <ChoiceChip selected={counterOnly} className="min-h-11 shrink-0 px-2.5" aria-label="Chỉ hiện người khắc địch" title="Chỉ hiện người khắc địch"
            onClick={() => { setCounterOnly(!counterOnly); paged.setPage(0); }}>
            <span className={counterOnly ? "" : "text-jade"}>★</span>
          </ChoiceChip>
        )} />

      <ul className={`grid gap-1.5 ${narrow ? "grid-cols-2" : "grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))]"}`} role="group" aria-labelledby={labelId} {...paged.listProps}>
        {shown.map((c) => {
          const on = team.includes(c.id);
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={on}
                disabled={!on && team.length >= max}
                onClick={() => onToggle(c.id)}
                className={choiceVariants({
                  size: "sm",
                  className: "w-full justify-start gap-2 px-2 py-1 text-left font-normal",
                })}
              >
                <Portrait id={c.id} element={c.element} profession={c.profession} className={`${narrow ? "size-8" : "size-9"} shrink-0`} />
                <span className="min-w-0 leading-tight">
                  <span className="block truncate font-semibold">
                    {c.name}
                    {marks.includes(c.element) && <span className={on ? "" : "text-jade"}> ★</span>}
                  </span>
                  {narrow ? (
                    // Cột hẹp: chỉ icon (tên hệ/nghề ở tooltip) để chữ không vỡ dòng.
                    <span
                      className="flex items-center gap-1"
                      title={`${ELEMENT_NAME[c.element]}, ${PROFESSION_NAME[c.profession]}`}
                    >
                      <ElementIcon element={c.element} className="size-4 opacity-80" />
                      <ProfessionIcon profession={c.profession} className="size-4 opacity-80" />
                      <LevelTag level={levels[c.id]} suggest={suggestLevel} plain={on} />
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-caption opacity-80">
                      <ElementIcon element={c.element} className="size-3.5" />
                      {ELEMENT_NAME[c.element]},
                      <ProfessionIcon profession={c.profession} className="size-3.5" />
                      {PROFESSION_NAME[c.profession]}
                      <LevelTag level={levels[c.id]} suggest={suggestLevel} plain={on} />
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {list.length === chosen.length && filtered && (
        <p className="text-caption text-on-wood-soft">Không có ai khớp bộ lọc.</p>
      )}
      <PageControls paged={paged} label="Trang người đi cùng" />
    </div>
  );
}

/** "Cấp N" trên thẻ người đi cùng; dưới cấp gợi ý của màn thì màu cảnh báo, đủ cấp thì màu ngọc. */
export function LevelTag({ level, suggest, plain = false }: { level?: number; suggest?: number; plain?: boolean }) {
  if (level === undefined) return null;
  const low = suggest !== undefined && level < suggest;
  const tone = plain || suggest === undefined ? "" : low ? "text-danger" : "text-jade";
  return (
    <span
      className={`text-caption font-semibold tabular-nums ${tone}`}
      title={suggest === undefined ? undefined : low ? `Dưới cấp gợi ý ${suggest}` : `Đủ cấp gợi ý ${suggest}`}
    >
      Cấp {level}
    </span>
  );
}
