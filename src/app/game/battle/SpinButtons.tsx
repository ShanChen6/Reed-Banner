"use client";
// Nút xoay của hệ Phong, đặt ngay trên bàn cờ sát vòng xoay thay cho dòng nút "ghép 3" dưới bàn (Shan 24/12/2026: dòng đó thừa,
// ô sẽ ghép được đã sáng lên trên bàn).

import type { Pos } from "@/core";

export function SpinButtons({ center, rows, cols, options, onSpin, onPreview }: {
  center: Pos;
  rows: number;
  cols: number;
  options: readonly { readonly turns: number; readonly matched: ReadonlySet<number> }[];
  onSpin: (turns: number) => void;
  /** Rê hoặc lấy nét một nút: bàn cờ xem trước nấc đó; null là thôi. */
  onPreview?: (turns: number | null) => void;
}) {
  // Nằm dưới vòng 3×3; vòng sát đáy bàn thì nằm trên.
  const below = center.row + 2 < rows;
  return (
    <div
      className="absolute z-20 flex -translate-x-1/2 gap-1.5"
      style={{
        left: `clamp(3.25rem, ${((center.col + 0.5) / cols) * 100}%, calc(100% - 3.25rem))`,
        ...(below ? { top: `${((center.row + 2) / rows) * 100}%` } : { bottom: `${((rows - center.row + 1) / rows) * 100}%` }),
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
    >
      {options.map(({ turns, matched }) => (
        <button
          key={turns}
          type="button"
          onClick={() => onSpin(turns)}
          onPointerEnter={() => onPreview?.(turns)}
          onPointerLeave={() => onPreview?.(null)}
          onFocus={() => onPreview?.(turns)}
          onBlur={() => onPreview?.(null)}
          className="grid h-11 min-w-11 place-items-center rounded-full border-2 border-white/70 bg-info px-2 text-base font-bold text-white shadow-lg"
          aria-label={`Xoay ${turns} nấc theo chiều kim đồng hồ, ${matched.size > 0 ? `ghép được ${matched.size} ô` : "không ghép được ô nào"}`}
        >
          {turns > 1 ? `↻${turns}` : "↻"}
        </button>
      ))}
    </div>
  );
}
