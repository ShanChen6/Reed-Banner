"use client";

// Ảnh tải hỏng (mạng chập chờn, máy chủ ảnh bận) thì tự tải lại vài lần thay vì để ô trống (Shan 23/12/2026: thường xuyên
// không trả ảnh về). Một trình nghe ở window, pha capture vì sự kiện `error` của ảnh không nổi bọt. Tệp thật sự không có (404)
// thì để màn tự xử lý ngay, vì nhiều chỗ dựa vào đó để lùi sang tranh khác.

import { useEffect } from "react";
import { RETRY_WAITS, retryUrl } from "./imageRetry";

type Picture = HTMLImageElement | SVGImageElement;

const srcOf = (el: Picture): string => (el instanceof HTMLImageElement ? el.currentSrc || el.src : (el.getAttribute("href") ?? ""));

export default function ImageRetry() {
  useEffect(() => {
    const tries = new WeakMap<Picture, { base: string; count: number }>();
    /** Ảnh đã thử hết cách: lần `error` kế tiếp để màn nhận. */
    const given = new WeakSet<Picture>();
    const timers = new Set<number>();
    let alive = true;

    const giveUp = (el: Picture) => {
      given.add(el);
      el.dispatchEvent(new Event("error"));
    };

    const retry = async (el: Picture, failed: string, base: string, count: number) => {
      const next = retryUrl(base, location.origin, count + 1);
      if (!next) return giveUp(el);
      if (count === 0) {
        const status = await fetch(next, { method: "HEAD" }).then((r) => r.status, () => 0);
        if (!alive) return;
        if (status === 404) return giveUp(el);
      }
      const id = window.setTimeout(() => {
        timers.delete(id);
        // Màn đã bỏ ảnh hoặc đổi sang ảnh khác thì thôi.
        if (!el.isConnected || srcOf(el) !== failed) return;
        if (el instanceof HTMLImageElement) {
          el.removeAttribute("srcset");
          el.src = next;
        } else el.setAttribute("href", next);
      }, RETRY_WAITS[count]);
      timers.add(id);
    };

    /** Trả về true nếu sẽ tự tải lại. */
    const handle = (el: Picture): boolean => {
      if (given.has(el)) {
        given.delete(el);
        return false;
      }
      const failed = srcOf(el);
      const before = tries.get(el);
      const same = before && retryUrl(before.base, location.origin, before.count) === retryUrl(failed, location.origin, before.count);
      const base = same ? before.base : failed;
      const count = same ? before.count : 0;
      if (count >= RETRY_WAITS.length || !retryUrl(base, location.origin, 1)) return false;
      tries.set(el, { base, count: count + 1 });
      void retry(el, failed, base, count);
      return true;
    };

    const onError = (e: Event) => {
      const el = e.target;
      if ((el instanceof HTMLImageElement || el instanceof SVGImageElement) && handle(el)) e.stopPropagation();
    };
    window.addEventListener("error", onError, true);
    // Ảnh hỏng trước khi mã trang chạy: trình duyệt đã báo lỗi rồi nên phải tự tìm.
    for (const el of document.images) if (el.complete && el.naturalWidth === 0 && el.currentSrc) handle(el);
    return () => {
      alive = false;
      window.removeEventListener("error", onError, true);
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);
  return null;
}
