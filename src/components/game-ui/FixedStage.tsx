"use client";

import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

// Sân khấu cố định (Shan chốt 12/12/2026, docs/05-ui-ux/design-system/theme.md dòng "Sân khấu cố định"): màn trận dựng
// một lần ở khung thiết kế 1600×832 (cửa sổ 1600×900 trừ header 68px) rồi co giãn đều theo phần cửa sổ dưới header,
// dư thì viền hai bên hoặc trên dưới, như web game vẽ trên canvas. Mọi máy, toàn màn hay không, thấy cùng một bố cục.
// Hệ số dưới 0,7 (cửa sổ nhỏ hơn khoảng 1120×650) hoặc màn dọc thì trả null: màn dùng bố cục responsive như cũ.
// Bên trong `.ui-stage` các biến thể xl, 2xl luôn bật và 3xl luôn tắt (globals.css), để bố cục không chạy theo cửa sổ.

export const STAGE_WIDTH = 1600;
export const STAGE_HEIGHT = 832;
export const STAGE_MIN_SCALE = 0.7;

/** Cửa sổ chắc chắn nhỏ hơn ngưỡng (1600×832 nhân 0,7, chưa kể header). */
const TOO_SMALL = `(max-width: ${STAGE_WIDTH * STAGE_MIN_SCALE - 1}px), (max-height: ${Math.floor(STAGE_HEIGHT * STAGE_MIN_SCALE)}px)`;

/**
 * Máy tính bảng (chạm tay, hẹp hơn khung thiết kế): thu cả khung thì nút kỹ năng chỉ còn 25–35px, khó bấm trúng, nên dùng bố
 * cục riêng có hàng kỹ năng to dưới bàn cờ (biến thể `touch-battle` trong globals.css, Shan chọn 23/12/2026).
 */
const TOUCH_TABLET = `(pointer: coarse) and (max-width: ${STAGE_WIDTH - 1}px)`;

export interface StageFit {
  /** Hệ số co giãn của khung thiết kế. */
  readonly scale: number;
  /** Chiều cao phần cửa sổ dưới header (px), cũng là chiều cao vùng chứa sân khấu. */
  readonly height: number;
}

/** Đo cửa sổ thành chuỗi "hệ số|chiều cao" (giá trị nguyên thủy để useSyncExternalStore so được), "" khi không dùng sân khấu. */
function stageKey(): string {
  // Điện thoại: trình duyệt nới innerWidth khi nội dung tràn ngang, làm hệ số nhảy qua lại quanh ngưỡng và màn vẽ lại mãi.
  if (window.matchMedia(TOO_SMALL).matches || window.matchMedia(TOUCH_TABLET).matches) return "";
  const header = document.querySelector("header.game-header")?.getBoundingClientRect().height ?? 0;
  const width = window.innerWidth;
  const height = Math.max(0, window.innerHeight - header);
  const scale = Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT);
  return width <= height || scale < STAGE_MIN_SCALE ? "" : `${scale}|${height}`;
}

function subscribe(notify: () => void): () => void {
  window.addEventListener("resize", notify);
  return () => window.removeEventListener("resize", notify);
}

/** Tính hệ số sân khấu theo cửa sổ; `enabled` false (chưa vào trận, đang nhúng iframe) thì luôn null. */
export function useFixedStage(enabled: boolean): StageFit | null {
  const key = useSyncExternalStore(subscribe, () => (enabled ? stageKey() : ""), () => "");
  if (!key) return null;
  const [scale = 1, height = 0] = key.split("|").map(Number);
  return { scale, height };
}

/**
 * Bọc nội dung trong sân khấu khi `fit` có giá trị. Không có thì hai lớp bọc là `display: contents`, cây React giữ nguyên
 * nên đổi qua lại (kéo cửa sổ qua ngưỡng) không dựng lại trận.
 */
export function FixedStage({ fit, children }: { fit: StageFit | null; children: ReactNode }) {
  return (
    <div data-slot="stage-frame" className={fit ? "ui-stage-frame" : "contents"} style={fit ? { height: fit.height } : undefined}>
      <div
        data-slot="stage"
        className={fit ? "ui-stage" : "contents"}
        style={fit ? ({ "--stage-scale": fit.scale } as CSSProperties) : undefined}
      >
        {children}
      </div>
    </div>
  );
}
