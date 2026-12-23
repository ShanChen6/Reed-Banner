"use client";

import { useEffect, useRef, useState } from "react";
import { DTK_TURN_MS } from "@/core/dien-trang-ky";

const TICK_MS = 500;

/**
 * Giờ của một quyết định khi trình duyệt tự đếm (đấu sứ quân máy, cùng máy): `turn` đổi là đếm lại từ đầu, null là không đếm.
 * Rời thẻ trình duyệt thì đồng hồ đứng, để nghe điện thoại xong quay lại không mất lượt (Shan 23/12/2026).
 */
export function useTurnClock(turn: string | null, onTimeout: () => void): number | null {
  const [left, setLeft] = useState<{ readonly turn: string; readonly ms: number } | null>(null);
  const done = useRef(onTimeout);
  useEffect(() => {
    done.current = onTimeout;
  }, [onTimeout]);
  useEffect(() => {
    if (!turn) return;
    let ms = DTK_TURN_MS;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      // Trình duyệt làm chậm bộ hẹn giờ của thẻ chạy nền: mỗi nhịp chỉ trừ tối đa hai lần quãng bình thường.
      if (!document.hidden) ms -= Math.min(now - last, 2 * TICK_MS);
      last = now;
      setLeft({ turn, ms: Math.max(0, ms) });
      if (ms > 0) return;
      window.clearInterval(timer);
      done.current();
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [turn]);
  if (!turn) return null;
  return left?.turn === turn ? left.ms : DTK_TURN_MS;
}
