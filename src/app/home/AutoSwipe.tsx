"use client";

// Dải vuốt ngang trang chủ (`swipe-row` có `data-auto-swipe`) chạy như băng chuyền khép vòng (Shan 15/12/2026): thẻ
// cuối hiện ló bên trái thẻ đầu ngay từ lần đầu, vuốt hay tự cuộn qua thẻ cuối thì sang lại thẻ đầu mà không giật về.
// Cách làm: chép cả dải thành một bản trước và một bản sau (bản chép ẩn với trình đọc màn hình, không bấm Tab tới),
// cuộn tới thẻ thật đầu tiên; dừng ở bản chép thì nhảy không hoạt ảnh sang thẻ thật tương ứng. Chỉ chạy dưới 640px;
// tự cuộn dừng khi người dùng chạm, khi dải ngoài màn hình hay tab ẩn, tắt khi máy bật giảm chuyển động.

import { useEffect } from "react";

/** Mỗi thẻ đứng yên bao lâu trước khi sang thẻ kế. */
const STEP_MS = 3500;
/** Người dùng vừa chạm vào dải thì chờ chừng này mới tự cuộn tiếp. */
const PAUSE_MS = 8000;

/** Chép các thẻ thật thành bản ẩn (không đọc, không bấm tới). */
function cloneItems(items: readonly HTMLElement[]): HTMLElement[] {
  return items.map((li) => {
    const c = li.cloneNode(true) as HTMLElement;
    c.dataset.swipeClone = "";
    c.setAttribute("aria-hidden", "true");
    c.inert = true;
    return c;
  });
}

/** Khoảng cách giữa hai thẻ liền nhau trong dải. */
const stepOf = (row: HTMLElement) => {
  const first = row.firstElementChild as HTMLElement | null;
  return first ? first.offsetWidth + (parseFloat(getComputedStyle(row).columnGap) || 0) : 0;
};

export default function AutoSwipe() {
  useEffect(() => {
    const phone = window.matchMedia("(width < 40rem)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rows = [...document.querySelectorAll<HTMLElement>("[data-auto-swipe]")];
    /** Số thẻ thật của mỗi dải. */
    const count = new Map<HTMLElement, number>();
    const visible = new Set<HTMLElement>();
    const pausedUntil = new Map<HTMLElement, number>();
    const cleanups: (() => void)[] = [];

    for (const row of rows) {
      const items = [...row.children] as HTMLElement[];
      if (items.length < 2) continue;
      count.set(row, items.length);
      row.prepend(...cloneItems(items));
      row.append(...cloneItems(items));
      // Nhảy vào vùng thẻ thật (bản chép đứng trước có đúng `n` thẻ).
      const home = () => {
        const n = count.get(row)!;
        const step = stepOf(row);
        if (!phone.matches || !step) return;
        const i = Math.round(row.scrollLeft / step);
        if (i < n) row.scrollTo({ left: row.scrollLeft + n * step, behavior: "instant" });
        else if (i >= 2 * n) row.scrollTo({ left: row.scrollLeft - n * step, behavior: "instant" });
      };
      const start = () => {
        if (phone.matches) row.scrollTo({ left: count.get(row)! * stepOf(row), behavior: "instant" });
      };
      start();
      phone.addEventListener("change", start);
      // Trình duyệt chưa có scrollend thì đợi cuộn yên 150ms.
      let idle = 0;
      const onScroll = () => {
        window.clearTimeout(idle);
        idle = window.setTimeout(home, 150);
      };
      const hold = () => pausedUntil.set(row, performance.now() + PAUSE_MS);
      const supportsEnd = "onscrollend" in window;
      row.addEventListener(supportsEnd ? "scrollend" : "scroll", supportsEnd ? home : onScroll, { passive: true });
      row.addEventListener("pointerdown", hold, { passive: true });
      row.addEventListener("wheel", hold, { passive: true });
      cleanups.push(() => {
        window.clearTimeout(idle);
        phone.removeEventListener("change", start);
        row.removeEventListener(supportsEnd ? "scrollend" : "scroll", supportsEnd ? home : onScroll);
        row.removeEventListener("pointerdown", hold);
        row.removeEventListener("wheel", hold);
        row.querySelectorAll(":scope > [data-swipe-clone]").forEach((c) => c.remove());
      });
    }

    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target as HTMLElement);
          else visible.delete(e.target as HTMLElement);
        }
      },
      { threshold: 0.6 },
    );
    for (const row of count.keys()) seen.observe(row);

    const tick = () => {
      if (!phone.matches || still.matches || document.hidden) return;
      const now = performance.now();
      for (const row of visible) {
        if ((pausedUntil.get(row) ?? 0) > now) continue;
        const step = stepOf(row);
        if (step) row.scrollTo({ left: row.scrollLeft + step, behavior: "smooth" });
      }
    };
    const timer = window.setInterval(tick, STEP_MS);
    return () => {
      window.clearInterval(timer);
      seen.disconnect();
      cleanups.forEach((c) => c());
    };
  }, []);
  return null;
}
