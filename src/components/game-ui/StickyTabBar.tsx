"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// Chống giật khi đổi thẻ dưới 1280px (Shan chốt 12/12/2026, docs/05-ui-ux/design-system/theme.md dòng "Đổi thẻ không
// giật"): thanh thẻ dính ngay dưới header khi cuộn, phần nội dung dưới thẻ cao tối thiểu bằng phần cửa sổ còn lại
// (`.ui-tab-body`) nên trang không co lại khi qua thẻ ngắn. Đổi thẻ lúc thanh đang dính thì cuộn về đầu nội dung thẻ
// mới, thanh thẻ đứng yên đúng chỗ cũ. Từ 1280px màn vừa khung tự lo nên CSS chỉ áp dưới 1280px.

/** Bọc hàng thẻ của màn: `active` là thẻ đang chọn, đổi thì neo lại vị trí cuộn. */
export function StickyTabBar({ active, className, children }: { active: string; className?: string; children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);
  // Thanh có đang dính ngay trước lần bấm đổi thẻ không (đo trước khi nội dung đổi, vì sau đó trang có thể đã co).
  const stuck = useRef(false);
  const first = useRef(true);

  const note = () => {
    const el = bar.current;
    if (el) stuck.current = naturalTop(el) < stickyTop(el) - 1;
  };

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = bar.current;
    if (!stuck.current || !el || getComputedStyle(el).position !== "sticky") return;
    stuck.current = false;
    // Phải nhảy ngay (html đang để cuộn mượt): bàn cờ đo lại cỡ khi trang đang trượt thì trình duyệt dời đích, trôi về đầu trang.
    window.scrollTo({ top: naturalTop(el) + window.scrollY - stickyTop(el), behavior: "instant" });
  }, [active]);

  // Cao hàng thẻ cho thanh lọc dính ngay bên dưới (.ui-filter-sticky).
  useLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const root = document.documentElement.style;
    const ro = new ResizeObserver(() => root.setProperty("--sticky-tabs-h", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.removeProperty("--sticky-tabs-h");
    };
  }, []);

  return (
    <div ref={bar} data-slot="sticky-tabs" className={cn("ui-tabbar-sticky", className)} onPointerDownCapture={note} onKeyDownCapture={note}>
      {children}
    </div>
  );
}

/** Vị trí của thanh nếu không dính (tạm bỏ sticky để đo, đổi lại ngay trong cùng một khung hình nên không nháy). */
function naturalTop(el: HTMLElement): number {
  const before = el.style.position;
  el.style.position = "static";
  const top = el.getBoundingClientRect().top;
  el.style.position = before;
  return top;
}

function stickyTop(el: HTMLElement): number {
  return Number.parseFloat(getComputedStyle(el).top) || 0;
}
