"use client";

// Nhớ hình dạng danh sách lần trước (số cột, số thẻ, cao mỗi thẻ) để khung chờ lần sau vẽ đúng chừng ấy (Shan
// 23/12/2026: khung chờ vẽ sẵn 5 thẻ, nick có hơn 20 tướng thì lệch). Danh sách thật gắn `data-list="<tên>"` ở lưới và gọi
// `useListMemory`; khung chờ đọc bằng `useListShape`. Lưu ở máy người chơi, xóa khi rời trại (`forgetLists`).

import { useCallback, useEffect, useSyncExternalStore } from "react";

export interface ListShape {
  readonly cols: number;
  /** Số thẻ đang hiện ở một trang đầy. */
  readonly shown: number;
  /** Tổng số mục của danh sách. */
  readonly total: number;
  /** Cao một thẻ (px). */
  readonly height: number;
  /** Cỡ cửa sổ lúc đo, dạng "1440x900". */
  readonly view: string;
}

const PREFIX = "co-lau:list:";
const cache = new Map<string, { raw: string | null; shape: ListShape | null }>();

export const viewSize = () => `${window.innerWidth}x${window.innerHeight}`;

/** Đọc chuỗi đã lưu; hỏng hay thiếu trường thì coi như chưa nhớ. */
export function parseShape(raw: string | null): ListShape | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as Partial<ListShape>;
    const ok = [s.cols, s.shown, s.total, s.height].every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0);
    return ok && typeof s.view === "string" && s.cols! > 0 ? (s as ListShape) : null;
  } catch {
    return null;
  }
}

/**
 * Số thẻ khung chờ cần vẽ. Cùng cỡ cửa sổ thì đúng số lần trước; khác cỡ thì theo tổng số mục, nhiều nhất `cap` thẻ (phần
 * dư bị khung cắt); chưa nhớ gì thì `fallback`.
 */
export function skeletonCount(shape: ListShape | null, view: string, fallback: number, cap = 24): number {
  if (!shape) return fallback;
  return shape.view === view ? Math.min(shape.shown, 60) : Math.min(shape.total, cap);
}

function read(name: string): ListShape | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(PREFIX + name);
  } catch {
    // Trình duyệt chặn lưu trữ: khung chờ dùng số mặc định.
  }
  const hit = cache.get(name);
  if (hit && hit.raw === raw) return hit.shape;
  const shape = parseShape(raw);
  cache.set(name, { raw, shape });
  return shape;
}

const noSubscribe = () => () => {};

/** Hình dạng danh sách lần trước; null khi chưa có hoặc đang vẽ ở máy chủ. */
export function useListShape(name: string): ListShape | null {
  return useSyncExternalStore(noSubscribe, useCallback(() => read(name), [name]), () => null);
}

/** Ghi lại hình dạng danh sách đang hiện. `total` là tổng số mục khi chưa lọc, `pageSize` là số mục mỗi trang. */
export function useListMemory(name: string, total: number, pageSize: number): void {
  useEffect(() => {
    if (!name) return;
    const grid = document.querySelector<HTMLElement>(`[data-list="${name}"]`);
    if (!grid || typeof ResizeObserver === "undefined") return;
    const save = () => {
      const item = grid.firstElementChild as HTMLElement | null;
      if (!item || item.offsetHeight === 0) return;
      const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length);
      const shape: ListShape = { cols, shown: Math.min(total, pageSize), total, height: item.offsetHeight, view: viewSize() };
      try {
        window.localStorage.setItem(PREFIX + name, JSON.stringify(shape));
      } catch {
        // Không lưu được thì thôi.
      }
    };
    const observer = new ResizeObserver(save);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [name, total, pageSize]);
}

/** Rời trại: nick sau có số tướng khác nên quên hết. */
export function forgetLists(): void {
  try {
    for (const key of Object.keys(window.localStorage)) if (key.startsWith(PREFIX)) window.localStorage.removeItem(key);
  } catch {
    // Không có gì để xóa.
  }
}
