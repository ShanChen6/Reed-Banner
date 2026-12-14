"use client";

// Tự cuộn các dải vuốt ngang (`swipe-row` có `data-auto-swipe`) như slide, hết dải thì quay về thẻ đầu
// (Shan 15/12/2026: "tự động cuộn scroll ngang có lặp lại giống kiểu slide"). Chỉ chạy dưới 640px, khi dải đang trong
// màn hình và tab đang mở; người dùng chạm hay vuốt thì dừng một lúc; tắt hẳn khi máy bật giảm chuyển động.

import { useEffect } from "react";

/** Mỗi thẻ đứng yên bao lâu trước khi sang thẻ kế. */
const STEP_MS = 3500;
/** Người dùng vừa chạm vào dải thì chờ chừng này mới tự cuộn tiếp. */
const PAUSE_MS = 8000;

export default function AutoSwipe() {
  useEffect(() => {
    const phone = window.matchMedia("(width < 40rem)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rows = [...document.querySelectorAll<HTMLElement>("[data-auto-swipe]")];
    const visible = new Set<HTMLElement>();
    const pausedUntil = new Map<HTMLElement, number>();
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target as HTMLElement);
          else visible.delete(e.target as HTMLElement);
        }
      },
      { threshold: 0.6 },
    );
    const hold = (row: HTMLElement) => () => pausedUntil.set(row, performance.now() + PAUSE_MS);
    const holds = rows.map((row) => {
      seen.observe(row);
      const h = hold(row);
      row.addEventListener("pointerdown", h, { passive: true });
      row.addEventListener("wheel", h, { passive: true });
      return h;
    });
    const tick = () => {
      if (!phone.matches || still.matches || document.hidden) return;
      const now = performance.now();
      for (const row of visible) {
        if ((pausedUntil.get(row) ?? 0) > now) continue;
        const first = row.firstElementChild as HTMLElement | null;
        if (!first) continue;
        const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
        const step = first.offsetWidth + gap;
        const end = row.scrollWidth - row.clientWidth;
        if (end <= 2) continue;
        // Hết dải thì về thẻ đầu, như slide lặp vòng.
        row.scrollTo({ left: row.scrollLeft >= end - 4 ? 0 : Math.min(end, row.scrollLeft + step), behavior: "smooth" });
      }
    };
    const timer = window.setInterval(tick, STEP_MS);
    return () => {
      window.clearInterval(timer);
      seen.disconnect();
      rows.forEach((row, i) => {
        row.removeEventListener("pointerdown", holds[i]!);
        row.removeEventListener("wheel", holds[i]!);
      });
    };
  }, []);
  return null;
}
