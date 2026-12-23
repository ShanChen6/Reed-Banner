"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Điện thoại theo quy tắc giao diện (docs/05-ui-ux/design-system/theme.md, mục "Điện thoại"): dưới 640px. */
export const PHONE_QUERY = "(max-width: 639.98px)";

/**
 * Theo dõi một media query. Server render và lần render đầu luôn trả `fallback` (mặc định false) để không lệch
 * hydrate; sau đó đổi theo trình duyệt.
 */
export function useMediaQuery(query: string, fallback = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => fallback);
}

/**
 * Điện thoại xoay ngang (Shan chọn 14/12/2026): màn thấp dưới 500px, rộng từ 640px. Màn chế độ dùng bố cục vừa khung như
 * máy tính (khớp biến thể lg, xl, fit-short trong globals.css); màn trận giữ bố cục ngang riêng.
 */
export const LANDSCAPE_PHONE = "(orientation: landscape) and (max-height: 499px) and (min-width: 640px)";

/** Điện thoại, cầm dọc hay xoay ngang: Hướng dẫn mở thành bảng cuộn từ nút "?" (Shan đồng ý cho màn ngang 23/12/2026). */
export const ANY_PHONE_QUERY = `${PHONE_QUERY}, ${LANDSCAPE_PHONE}`;

/** Máy tính bảng: chạm là chính, không phải điện thoại. Chuột (cửa sổ hẹp trên máy tính) không khớp. */
export const TABLET_QUERY = "(pointer: coarse) and (hover: none) and (min-width: 640px) and (min-height: 500px)";
/** Máy tính bảng đang cầm dọc: game chỉ chơi màn ngang nên hiện lời mời xoay máy (Shan chốt 24/12/2026). */
export const UPRIGHT_TABLET = `${TABLET_QUERY} and (orientation: portrait)`;

/**
 * Bề rộng dùng bố cục vừa khung: từ 1280px, hoặc máy tính bảng xoay ngang từ 1024px (Shan chọn 23/12/2026: ảnh bìa thấp lại,
 * bàn cờ và nút vừa một màn). Khớp biến thể `xl` và các `@media` vừa khung trong globals.css, components.css.
 */
const WIDE = "((min-width: 1280px) or ((min-width: 1024px) and (min-height: 500px) and (orientation: landscape)))";

/**
 * Máy tính đủ rộng để màn chế độ khóa đúng chiều cao cửa sổ (Shan chốt 28/11/2026, làm mẫu ở Bình Loạn): từ 1280px
 * khung chế độ cao bằng màn hình, nội dung dài thì chia trang thay vì kéo dài trang. Hẹp hơn thì trang cuộn như cũ.
 */
export const DESKTOP_FIT_QUERY = `${WIDE}, ${LANDSCAPE_PHONE}`;

/** Máy tính thấp (laptop 1366×768): khung vừa màn hình còn ít chỗ, các màn gọn thêm (chặng lật trang, ẩn chữ phụ). */
export const SHORT_FIT_QUERY = `${WIDE} and (max-height: 899px), ${LANDSCAPE_PHONE}`;
