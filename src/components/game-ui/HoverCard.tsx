"use client";

// Thẻ chú giải nổi: rê chuột, dùng bàn phím hoặc chạm vào biểu tượng thì hiện thẻ mô tả ngay cạnh, rời đi là ẩn. Dùng cho
// hàng biểu tượng kỹ năng ở sảnh trận để không phải bày sẵn mười thẻ mô tả bên dưới (Shan 23/12/2026).

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

const GAP = 8;
const EDGE = 8;

export function HoverCard({ label, content, children, className, onActivate, buttonProps }: {
  /** Tên đọc cho trình đọc màn hình (tên kỹ năng). */
  readonly label: string;
  readonly content: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
  /** Biểu tượng cũng là nút (ô trang bị mở bảng chọn đồ): bấm thì chạy việc này, thẻ chỉ hiện khi rê chuột hoặc dùng bàn phím. */
  readonly onActivate?: () => void;
  /** Thuộc tính thêm cho nút, ví dụ `aria-haspopup`. */
  readonly buttonProps?: Pick<ComponentProps<"button">, "aria-haspopup" | "aria-pressed">;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<Element | null>(null);
  const close = useCallback(() => setHost(null), []);
  // Đặt trong hộp thoại hay khối toàn màn hình đang mở thì mới nằm trên lớp đó.
  const open = () => {
    const el = trigger.current;
    if (el) setHost(el.closest("dialog") ?? document.fullscreenElement ?? document.body);
  };

  useLayoutEffect(() => {
    const el = card.current;
    const at = trigger.current?.getBoundingClientRect();
    if (!host || !el || !at) return;
    const box = el.getBoundingClientRect();
    const above = at.top - GAP - box.height;
    const below = Math.min(at.bottom + GAP, window.innerHeight - EDGE - box.height);
    el.style.top = `${Math.max(EDGE, above >= EDGE ? above : below)}px`;
    el.style.left = `${Math.max(EDGE, Math.min(at.left + at.width / 2 - box.width / 2, window.innerWidth - EDGE - box.width))}px`;
    el.style.visibility = "visible";
  }, [host]);

  useEffect(() => {
    if (!host) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) => !trigger.current?.contains(e.target as Node) && close();
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", close, true);
    };
  }, [host, close]);

  return (
    <>
      <button ref={trigger} type="button" aria-label={label} aria-describedby={host ? id : undefined} className={cn(onActivate ? "cursor-pointer" : "cursor-help", className)} {...buttonProps}
        onPointerEnter={(e) => e.pointerType === "mouse" && open()}
        onPointerLeave={(e) => e.pointerType === "mouse" && close()}
        onClick={(e) => {
          if (onActivate) {
            close();
            onActivate();
          } else if ((e.nativeEvent as PointerEvent).pointerType === "mouse" || !host) open();
          else close();
        }}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && open()}
        onBlur={close}>
        {children}
      </button>
      {host && createPortal(
        <div ref={card} id={id} role="tooltip" style={{ visibility: "hidden" }}
          className="ui-surface-wood pointer-events-none fixed top-0 left-0 z-[70] w-max max-w-[min(26rem,calc(100vw-1rem))] rounded-lg border border-frame-line p-1 text-sm text-on-wood shadow-xl">
          {content}
        </div>, host)}
    </>
  );
}
