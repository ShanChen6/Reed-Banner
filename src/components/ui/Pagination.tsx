"use client";

import { useCallback, useState, type CSSProperties, type ReactNode, type RefCallback } from "react";
import { Button } from "./button";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { cn } from "@/lib/cn";
import { useWarmPages } from "@/lib/warmImages";

/** Supports cursor APIs without assuming the total number of pages. */
export function Pagination({ hasPrevious, hasNext, onPrevious, onNext, busy = false, label = "Phân trang", previousLabel = "Trang trước", nextLabel = "Trang sau", className, children }: {
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  busy?: boolean;
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
  className?: string;
  children?: ReactNode;
}) {
  return <nav data-slot="pagination" aria-label={label} aria-busy={busy || undefined}
    className={cn("flex flex-wrap items-center justify-end gap-2", className)}>
    <Button variant="secondary" size="sm" disabled={busy || !hasPrevious} onClick={onPrevious}>
      {/* Máy tính bảng xoay ngang: ba cột hẹp, hai nút chữ làm rớt hàng nên chỉ còn mũi tên. */}
      <ChevronLeftIcon aria-hidden className="hidden size-4 tab-land:block" />
      <span className="tab-land:sr-only">{previousLabel}</span>
    </Button>
    {children && <span aria-live="polite" aria-atomic="true">{children}</span>}
    <Button variant="secondary" size="sm" disabled={busy || !hasNext} onClick={onNext}>
      <ChevronRightIcon aria-hidden className="hidden size-4 tab-land:block" />
      <span className="tab-land:sr-only">{nextLabel}</span>
    </Button>
  </nav>;
}

/** Danh sách cắt trang ở phía client. */
export interface PagedItems<T> {
  /** Trang hiện tại, đếm từ 0. */
  page: number;
  pages: number;
  pageItems: readonly T[];
  setPage: (page: number) => void;
  /**
   * Trải lên phần tử bọc danh sách (`{...paged.listProps}`) để trang ít mục hơn (trang cuối) giữ chiều cao của
   * trang đầy, khối bên dưới và nút phân trang không nhảy lên.
   */
  listProps: PagedListProps;
}

export interface PagedListProps {
  ref: RefCallback<HTMLElement>;
  style: CSSProperties | undefined;
  /** Trang đang đầy mục: chỉ đo chiều cao những trang này. */
  "data-page-full": boolean;
}

/** Chiều cao trang đầy đo được, theo bề ngang lúc đo (đổi bề ngang thì đo lại). */
interface HeightLock {
  width: number;
  height: number;
}

/**
 * Chiều cao giữ cho trang thiếu mục: chỉ khi có nhiều trang và trang hiện tại thiếu mục, đã đo được trang đầy.
 * `alignContent: start` để lưới không giãn các hàng còn lại cho đầy khoảng trống.
 */
export function pagedListStyle(lock: HeightLock | null, pages: number, full: boolean): CSSProperties | undefined {
  if (!lock || pages <= 1 || full) return undefined;
  return { minHeight: lock.height, alignContent: "start" };
}

/**
 * Cắt `items` thành trang `pageSize` phần tử. Khi danh sách ngắn lại (mua xong, đổi bộ lọc) trang tự lùi về
 * trang cuối còn hợp lệ; muốn về trang đầu khi đổi bộ lọc thì đặt `key` theo bộ lọc cho component chứa hook.
 * `initialPage` chỉ dùng lúc component dựng (ví dụ mở thẳng trang có mục vừa tìm thấy, kèm `key` mới).
 * `imagesOf`: ảnh mỗi mục dùng, nạp trước cho trang kế bên để lật trang không chớp thẻ trống.
 */
export function usePagedItems<T>(items: readonly T[], pageSize: number, initialPage = 0, imagesOf?: (item: T) => readonly string[]): PagedItems<T> {
  const [page, setPage] = useState(initialPage);
  const [lock, setLock] = useState<HeightLock | null>(null);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pages - 1);
  const pageItems = items.slice(current * pageSize, (current + 1) * pageSize);
  const full = pageItems.length >= pageSize;
  useWarmPages(items, current, pageSize, imagesOf);
  // ResizeObserver đọc trang đầy hay thiếu qua data-page-full, khỏi gắn lại observer mỗi lần đổi trang.
  const observe = useCallback<RefCallback<HTMLElement>>((el) => {
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const width = Math.round(el.clientWidth);
      const height = el.offsetHeight;
      const isFull = el.dataset.pageFull === "true";
      setLock((prev) => {
        if (prev && prev.width !== width) return isFull ? { width, height } : null;
        if (!isFull) return prev;
        return prev && prev.height >= height ? prev : { width, height };
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return {
    page: current,
    pages,
    pageItems,
    setPage: (p) => setPage(Math.max(0, Math.min(p, pages - 1))),
    listProps: { ref: observe, style: pagedListStyle(lock, pages, full), "data-page-full": full },
  };
}

/** "Trang x/y" (`page` đếm từ 0). Bản ẩn giữ sẵn bề ngang của số trang dài nhất: sang trang 10 nút "Trang trước" không bị đẩy (Shan 23/12/2026). */
export function PageCount({ page, pages }: { page: number; pages: number }) {
  return (
    <span className="grid text-center text-caption text-on-wood-soft tabular-nums *:col-start-1 *:row-start-1">
      <span aria-hidden className="invisible">Trang {pages}/{pages}</span>
      <span>Trang {page + 1}/{pages}</span>
    </span>
  );
}

/** Nút Trang trước/sau kèm "Trang x/y" cho `usePagedItems`; ẩn khi chỉ có một trang. */
/** `always`: hiện cả khi chỉ một trang (hai nút khóa), để khung cố định không đổi cỡ. */
export function PageControls({ paged, label, className, always = false }: { paged: PagedItems<unknown>; label?: string; className?: string; always?: boolean }) {
  if (paged.pages <= 1 && !always) return null;
  return (
    <Pagination
      label={label}
      className={className}
      hasPrevious={paged.page > 0}
      hasNext={paged.page < paged.pages - 1}
      onPrevious={() => paged.setPage(paged.page - 1)}
      onNext={() => paged.setPage(paged.page + 1)}
    >
      <PageCount page={paged.page} pages={paged.pages} />
    </Pagination>
  );
}

/**
 * Số mục mỗi trang vừa đúng chỗ trống (Shan chốt 12/12/2026: từ 1280px danh sách chia trang theo chiều cao khung,
 * không cuộn). Gắn `areaRef` vào vùng co giãn (flex-1, min-h-0) bọc lưới; lưới là con đầu của vùng. Đo số cột từ
 * `grid-template-columns`, cao một hàng từ mục đầu, rồi tính số hàng vừa vùng. `enabled` tắt thì trả `fallback`.
 */
export function useFitPageSize(enabled: boolean, fallback: number): { areaRef: RefCallback<HTMLElement>; pageSize: number } {
  const [size, setSize] = useState<number | null>(null);
  const areaRef = useCallback<RefCallback<HTMLElement>>((area) => {
    if (!area || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const grid = area.firstElementChild as HTMLElement | null;
      const item = grid?.firstElementChild as HTMLElement | null;
      if (!grid || !item) return;
      const style = getComputedStyle(grid);
      const cols = Math.max(1, style.gridTemplateColumns.split(" ").filter(Boolean).length);
      const gap = parseFloat(style.rowGap) || 0;
      const rowH = item.offsetHeight;
      if (rowH <= 0) return;
      // Trừ phần lưới lùi xuống trong vùng (lề trên của lưới).
      const offset = grid.getBoundingClientRect().top - area.getBoundingClientRect().top;
      const rows = Math.max(1, Math.floor((area.clientHeight - offset + gap) / (rowH + gap)));
      setSize(rows * cols);
    };
    // Theo dõi cả vùng và lưới: chữ, ảnh tải xong làm thẻ cao lên hay chỗ phía trên đổi thì tính lại.
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    if (area.firstElementChild) observer.observe(area.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, []);
  return { areaRef, pageSize: enabled && size ? size : fallback };
}
