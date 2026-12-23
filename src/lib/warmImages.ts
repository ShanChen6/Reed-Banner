// Nạp và giải mã trước ảnh của trang kế bên, để lật trang là tranh hiện ngay trong cùng khung hình chứ không chớp thẻ
// trống rồi mới hiện (Shan 15/12/2026 ở Cửa Hàng, 23/12/2026 ở mọi chỗ phân trang). Thẻ dùng ảnh đã nạp trước cần
// `loading="eager"` và `decoding="sync"`: ảnh lazy luôn chờ thêm ít nhất một khung hình dù đã có sẵn.

import { useEffect } from "react";

/** Ảnh đã nạp sẵn trong phiên: giữ tham chiếu để trình duyệt không bỏ ảnh đã giải mã. */
const warmed = new Map<string, HTMLImageElement>();

export function warmImages(urls: Iterable<string>): void {
  for (const url of urls) {
    if (warmed.has(url)) continue;
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    warmed.set(url, img);
    // Tải hỏng thì quên đi, lần sau nạp lại.
    img.decode().catch(() => warmed.delete(url));
  }
}

/** Phần tử của trang trước và trang sau trang `page` (đếm từ 0). */
export function neighbourItems<T>(items: readonly T[], page: number, pageSize: number): T[] {
  return [...items.slice((page + 1) * pageSize, (page + 2) * pageSize), ...items.slice(Math.max(0, page - 1) * pageSize, page * pageSize)];
}

/** Nạp trước ảnh của trang trước và trang sau. Không truyền `imagesOf` thì không làm gì. */
export function useWarmPages<T>(items: readonly T[], page: number, pageSize: number, imagesOf?: (item: T) => readonly string[]): void {
  const urls = imagesOf ? [...new Set(neighbourItems(items, page, pageSize).flatMap(imagesOf))].join("\n") : "";
  useEffect(() => {
    if (urls) warmImages(urls.split("\n"));
  }, [urls]);
}
