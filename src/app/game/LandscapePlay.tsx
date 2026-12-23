"use client";

// Vùng chơi luôn nằm ngang trên điện thoại (Shan 23/12/2026, Điền Trang Ký: "khi vào chơi tự xoay ngang màn hình, bỏ chế độ
// dọc"). Vào ván thì phủ kín màn và xin khóa ngang: Android xoay thật (toàn màn hình + Screen Orientation), iPhone không cho web
// khóa hướng nên vùng chơi tự quay 90° bằng CSS, người chơi chỉ việc xoay máy. Màn khác điện thoại thì vẽ vùng chơi thường.

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";

/** Điện thoại cầm dọc, hoặc màn ngang thấp dưới 500px. */
const PHONE_PLAY = `${PHONE_QUERY}, (orientation: landscape) and (max-height: 499px)`;
/** Đang cầm dọc: vùng chơi phải tự quay. */
const UPRIGHT = `${PHONE_QUERY} and (orientation: portrait)`;

type LockableOrientation = ScreenOrientation & { lock?: (o: "landscape") => Promise<void> };

const LandContext = createContext(false);
/** Vùng chơi đang ở dạng ngang của điện thoại. */
export const useLandscapePlay = () => useContext(LandContext);

export function LandscapePlay({ label, className, children, fallback }: {
  label: string;
  className?: string;
  children: ReactNode;
  /** Vùng chơi của máy tính bảng và máy tính. */
  fallback: (children: ReactNode) => ReactNode;
}) {
  const land = useMediaQuery(PHONE_PLAY);
  const upright = useMediaQuery(UPRIGHT);

  useEffect(() => {
    if (!land) return;
    const root = document.documentElement;
    const orientation = screen.orientation as LockableOrientation | undefined;
    if (typeof orientation?.lock !== "function" || typeof root.requestFullscreen !== "function") return;
    let entered = false;
    let left = false;
    const leave = () => {
      orientation.unlock?.();
      if (entered && document.fullscreenElement === root) void document.exitFullscreen().catch(() => {});
    };
    void (async () => {
      try {
        if (!document.fullscreenElement) {
          await root.requestFullscreen({ navigationUI: "hide" });
          entered = true;
        }
        await orientation.lock!("landscape");
      } catch {
        // Trình duyệt không cho (chưa có thao tác chạm, máy không hỗ trợ): vùng chơi vẫn tự quay bằng CSS.
      }
      if (left) leave();
    })();
    return () => {
      left = true;
      leave();
    };
  }, [land]);

  if (!land) return fallback(children);
  // Đưa ra <body>: thân thẻ của màn chế độ là khung cuộn có container query nên cắt mất phần `position: fixed`.
  return createPortal(
    <LandContext.Provider value>
      <section aria-label={label} data-upright={upright || undefined} className={cn("land-play text-on-wood", className)}>{children}</section>
    </LandContext.Provider>,
    document.body,
  );
}
