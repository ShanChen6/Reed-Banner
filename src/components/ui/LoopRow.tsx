"use client";

// Hàng cuộn ngang khép vòng (Shan 16/12/2026, điện thoại): hàng thẻ con, hàng chip lọc… dài hơn bề ngang thì cuộn qua
// mục cuối sang lại mục đầu như băng chuyền, và mục đang chọn luôn tự cuộn vào giữa. Cách làm giống dải vuốt trang chủ
// (AutoSwipe): vẽ thêm một bản chép trước và một bản chép sau (ẩn với trình đọc màn hình, không bấm tới), cuộn dừng ở
// bản chép thì nhảy không hoạt ảnh về mục thật tương ứng. Hàng đủ chỗ thì không chép, chỉ là một hàng thường.

import { useCallback, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface LoopRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Vẽ các mục; `copy` là bản chép (nên bỏ id, key giữ nguyên được vì mỗi bản nằm trong khối riêng). */
  readonly render: (copy: boolean) => ReactNode;
  /** Giá trị đang chọn: đổi thì cuộn mục đang chọn (aria-selected/aria-pressed/aria-current) vào giữa. */
  readonly selected?: string | number | null;
}

const SELECTED = '[aria-selected="true"],[aria-pressed="true"],[aria-current="true"],[aria-current="page"]';

export function LoopRow({ render, selected, className, ...props }: LoopRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [loop, setLoop] = useState(false);

  /** Mục thật đầu tiên và mục đầu của bản chép sau (khoảng cách giữa hai mục là bề rộng một vòng). */
  const marks = useCallback(() => {
    const row = ref.current;
    const first = row?.querySelector<HTMLElement>(":scope > [data-loop-real] > *");
    const after = row?.querySelector<HTMLElement>(":scope > [data-loop-after] > *");
    return { row, first, after };
  }, []);

  const center = useCallback((smooth: boolean) => {
    const { row, first } = marks();
    if (!row || row.scrollWidth <= row.clientWidth + 1) return;
    const el = row.querySelector<HTMLElement>(`:scope > [data-loop-real] :is(${SELECTED})`);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = el ? el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2 : (first?.offsetLeft ?? 0) - (loop ? 8 : 0);
    row.scrollTo({ left, behavior: smooth && !still ? "smooth" : "instant" });
  }, [marks, loop]);

  // Bật vòng khi hàng tràn, tắt khi đủ chỗ (xoay màn, đổi cỡ chữ).
  useLayoutEffect(() => {
    const row = ref.current;
    if (!row) return;
    // Đo bề rộng đoạn thật (mục đầu tới hết mục cuối) theo cùng một cách khi bật và tắt, có khoảng đệm, để không bật
    // tắt qua lại mãi (bản chép làm hàng tràn, tắt bản chép lại vừa).
    const measure = () => {
      const items = row.querySelectorAll<HTMLElement>(":scope > [data-loop-real] > *");
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      const width = last.offsetLeft + last.offsetWidth - first.offsetLeft;
      if (!loop && width > row.clientWidth + 1) setLoop(true);
      else if (loop && width < row.clientWidth - 24) setLoop(false);
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(row);
    return () => seen.disconnect();
  }, [loop, marks]);

  // Vừa bật vòng hay mục đang chọn đổi: đưa mục đang chọn vào giữa (lần đầu không hoạt ảnh).
  const placed = useRef(false);
  useLayoutEffect(() => {
    center(placed.current);
    placed.current = true;
  }, [selected, loop, center]);

  // Dừng ở bản chép thì nhảy về đoạn thật tương ứng.
  useLayoutEffect(() => {
    const row = ref.current;
    if (!row || !loop) return;
    const home = () => {
      const { first, after } = marks();
      if (!first || !after) return;
      const lap = after.offsetLeft - first.offsetLeft;
      const mid = row.scrollLeft + row.clientWidth / 2;
      if (mid < first.offsetLeft) row.scrollTo({ left: row.scrollLeft + lap, behavior: "instant" });
      else if (mid >= after.offsetLeft) row.scrollTo({ left: row.scrollLeft - lap, behavior: "instant" });
    };
    let idle = 0;
    const onScroll = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(home, 150);
    };
    const supportsEnd = "onscrollend" in window;
    const kind = supportsEnd ? "scrollend" : "scroll";
    const handler = supportsEnd ? home : onScroll;
    row.addEventListener(kind, handler, { passive: true });
    return () => {
      window.clearTimeout(idle);
      row.removeEventListener(kind, handler);
    };
  }, [loop, marks]);

  return (
    <div ref={ref} className={cn("relative", className)} {...props}>
      {loop && <div aria-hidden inert data-loop-copy className="contents">{render(true)}</div>}
      <div role="none" data-loop-real className="contents">{render(false)}</div>
      {loop && <div aria-hidden inert data-loop-copy data-loop-after className="contents">{render(true)}</div>}
    </div>
  );
}
