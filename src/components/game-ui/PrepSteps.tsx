"use client";

import { useState } from "react";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";

/**
 * Màn chuẩn bị theo bước trên điện thoại (Shan chọn 12/12/2026): dưới 640px mỗi bước một màn thay vì xếp chồng mọi
 * khung thành trang dài. `on` cho biết đang chia bước (điện thoại và màn đang ở trạng thái chuẩn bị); `at(i)` cho biết
 * khung của bước i có hiện không (khi không chia bước thì mọi khung đều hiện).
 */
export function usePrepSteps(count: number, active = true) {
  const phone = useMediaQuery(PHONE_QUERY);
  const [index, setIndex] = useState(0);
  const on = phone && active;
  const go = (next: number) => {
    setIndex(Math.max(0, Math.min(count - 1, next)));
    requestAnimationFrame(() => window.scrollTo({ top: 0 }));
  };
  return { on, index, count, go, at: (i: number) => !on || index === i, label: `Bước ${index + 1}/${count}` } as const;
}
