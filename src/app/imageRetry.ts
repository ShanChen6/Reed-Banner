// Địa chỉ để tải lại một ảnh vừa hỏng (dùng ở ImageRetry.tsx).

/** Số lần thử lại và thời gian chờ trước mỗi lần (ms). */
export const RETRY_WAITS = [400, 1500, 4000] as const;

/**
 * Ảnh qua bộ thu nhỏ của Next (`/_next/image?url=…`) thì đi thẳng tới tệp gốc: bộ thu nhỏ có thể từ chối khi hết hạn mức còn
 * tệp gốc vẫn có. Ảnh trong `/art/` thêm `?r=n` để không dùng lại bản hỏng trong bộ nhớ đệm. Ảnh ở máy chủ khác hoặc ảnh dữ
 * liệu thì thôi (null).
 */
export function retryUrl(src: string, origin: string, attempt: number): string | null {
  let url: URL;
  try {
    url = new URL(src, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) return null;
  if (url.pathname === "/_next/image") {
    const raw = url.searchParams.get("url");
    if (!raw?.startsWith("/") || raw.startsWith("//")) return null;
    url = new URL(raw, origin);
  }
  if (!url.pathname.startsWith("/art/")) return null;
  url.searchParams.set("r", String(attempt));
  return url.pathname + url.search;
}
