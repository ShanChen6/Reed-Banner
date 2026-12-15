"use client";

import { useLayoutEffect, useRef } from "react";
import { fillPhoneHeight } from "./fitArea";

/**
 * Điện thoại (Shan 16/12/2026, "danh sách tự cuộn + gọn bớt"): gắn ref vào danh sách chính để nó cao vừa phần còn lại
 * của màn và tự cuộn, trang không cuộn. `on` tắt khi không phải điện thoại; `deps` đổi thì đo lại (dữ liệu vừa tải).
 */
export function usePhoneFill<T extends HTMLElement>(on: boolean, key?: unknown, min?: number) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    return fillPhoneHeight(el, min);
  }, [on, key, min]);
  return ref;
}
