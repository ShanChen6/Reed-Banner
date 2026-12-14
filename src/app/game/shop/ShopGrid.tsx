"use client";

// Lưới ô hàng dùng chung cho quầy Trang bị và Vật phẩm của Cửa Hàng (Shan 15/12/2026: "làm lưới ô như trong kho"):
// cùng khuôn ô vuông `gear-slot` với Kho đồ ở Doanh Trại, hiện hết hàng, trang cuối lấp ô trống cho lưới không đổi cỡ.
// Từ 1280px số ô mỗi trang vừa chiều cao khung (useFitPageSize), nút trang luôn ở đáy.

import { useEffect, type ReactNode } from "react";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { DESKTOP_FIT_QUERY, useMediaQuery } from "@/lib/useMediaQuery";

/** Ảnh đã nạp sẵn trong phiên: giữ tham chiếu để trình duyệt không bỏ ảnh đã giải mã. */
const warmed = new Map<string, HTMLImageElement>();

/** Nạp và giải mã trước ảnh, để lật trang ô hiện tranh ngay chứ không chớp trống rồi mới hiện (Shan 15/12/2026). */
function warmImages(urls: Iterable<string>): void {
  for (const url of urls) {
    if (warmed.has(url)) continue;
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    warmed.set(url, img);
    img.decode().catch(() => undefined);
  }
}

/** Điện thoại và máy tính bảng: 8 cột × 6 hàng mỗi trang. */
const PAGE_DEFAULT = 48;

export function ShopGrid<T>({
  items,
  keyOf,
  label,
  pageLabel,
  renderCell,
  imagesOf,
  columns = "grid-cols-6 sm:grid-cols-8 xl:grid-cols-12",
}: {
  items: readonly T[];
  keyOf: (item: T) => string;
  label: string;
  pageLabel: string;
  renderCell: (item: T) => ReactNode;
  /** Ảnh mỗi ô dùng: nạp trước cho mọi hàng đang lọc, lật trang không chớp. */
  imagesOf?: (item: T) => readonly string[];
  columns?: string;
}) {
  const fit = useMediaQuery(DESKTOP_FIT_QUERY);
  const { areaRef, pageSize } = useFitPageSize(fit, PAGE_DEFAULT);
  const paged = usePagedItems(items, pageSize);
  // Như Kho đồ (Shan 18/11/2026): trang nào cũng đủ ô, chỗ chưa có hàng là ô trống.
  const empties = Math.max(0, pageSize - paged.pageItems.length);
  useEffect(() => {
    if (!imagesOf) return;
    warmImages(new Set(items.flatMap((it) => imagesOf(it))));
  }, [items, imagesOf]);
  return (
    <div className="flex flex-col gap-2 xl:min-h-0 xl:flex-1">
      <div ref={fit ? areaRef : undefined} className="xl:min-h-0 xl:flex-1 xl:overflow-hidden">
        <ul aria-label={label} className={`grid gap-1.5 sm:gap-2 ${columns}`}>
          {/* Khóa theo vị trí ô: lật trang thì giữ nguyên nút DOM, chỉ đổi tranh, không dựng lại cả lưới. */}
          {paged.pageItems.map((it, i) => (
            <li key={i} data-key={keyOf(it)} className="relative">
              {renderCell(it)}
            </li>
          ))}
          {Array.from({ length: empties }, (_, i) => (
            <li key={`empty-${i}`} aria-hidden className="aspect-square rounded-lg border border-dashed border-frame-line-soft bg-wood-inset" />
          ))}
        </ul>
      </div>
      <PageControls paged={paged} label={pageLabel} always={fit} />
    </div>
  );
}

/** Ô một món: khuôn `gear-slot` như Kho đồ, góc trên trái nhãn phụ (giá), góc dưới phải số đang có. */
export function ShopCell({
  label,
  selected,
  dim = false,
  onClick,
  icon,
  corner,
  count,
}: {
  label: string;
  selected: boolean;
  dim?: boolean;
  onClick: () => void;
  icon: ReactNode;
  corner?: ReactNode;
  count?: ReactNode;
}) {
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-pressed={selected}
        onClick={onClick}
        aria-label={label}
        title={label}
        className={`gear-slot relative flex aspect-square w-full items-center justify-center rounded-lg p-0.5 ${selected ? "is-selected" : ""} ${dim ? "opacity-40" : ""}`}
      >
        {icon}
      </button>
      {corner !== undefined && (
        <span className="pointer-events-none absolute top-1 left-1 rounded-lg bg-black/70 px-1 text-caption leading-tight font-bold text-frame-gold-hi tabular-nums" aria-hidden>
          {corner}
        </span>
      )}
      {count !== undefined && (
        <span className="pointer-events-none absolute right-1 bottom-1 rounded-lg bg-black/70 px-1 text-caption leading-tight font-bold text-frame-gold-hi tabular-nums" aria-hidden>
          {count}
        </span>
      )}
    </>
  );
}
