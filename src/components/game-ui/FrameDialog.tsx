"use client";
// Hộp chọn giữa màn dùng chung: khung gỗ, tiêu đề, nội dung, nút "Xong". Dùng cho lựa chọn phụ được gom khỏi màn vừa một
// màn hình (Tháp Thí Luyện: đổi hệ, nghề thủ lĩnh; lọc tướng kèm). <dialog> mở bằng showModal: Esc, bấm nền hoặc "Xong"
// đều đóng; lựa chọn áp ngay khi bấm, không cần xác nhận.

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button, XIcon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { FrameCorners } from "./FrameCorners";

export function FrameDialog({ open, title, onClose, children, className, narrow = false, reading = false, tall = false, footer }: {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  /** Hộp hẹp (28rem) cho nội dung ngắn như chi tiết nhiệm vụ. */
  narrow?: boolean;
  /** Hộp chỉ để đọc, hoặc đã có nút chính riêng (Mua, Bán): đóng bằng nút X ở góc phải, không có nút "Xong". */
  reading?: boolean;
  /** Hộp rộng (60rem), cao cố định (47,5rem hoặc vừa cửa sổ thấp hơn): lọc danh sách ngắn đi hộp không co lại, danh sách bên
   *  trong tự chia trang theo chỗ trống (Shan 23/12/2026: 72rem cao kín màn là to quá). Nội dung là một khối flex-1, min-h-0. */
  tall?: boolean;
  /** Lối tắt cùng hàng với nút "Xong", bên trái. */
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn("m-auto max-h-[calc(100dvh-2rem)]", narrow ? "w-[min(28rem,calc(100vw-2rem))]" : tall ? "w-[min(60rem,calc(100vw-2rem))]" : "w-[min(44rem,calc(100vw-2rem))]", "overflow-visible bg-transparent p-0 text-on-wood backdrop:bg-black/70 backdrop:backdrop-blur-[2px]")}
    >
      {open && (
        // Khung đứng yên, chỉ thân cuộn (Shan 15/12/2026: nội dung dài cuộn tràn qua viền và góc khung): tiêu đề và nút
        // Xong cố định, viền vàng trong và bốn góc luôn bám mép hộp.
        <section className={cn("ui-frame ui-frame--raised relative flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden p-5 sm:p-6", tall && "h-[min(47.5rem,calc(100dvh-2rem))]", className)}>
          <FrameCorners size="size-6" />
          <div className="flex shrink-0 items-start justify-between gap-3 pb-4">
            <h2 id={`${id}-title`} className="ui-title-on-wood min-w-0 text-title">{title}</h2>
            {reading && (
              <button type="button" onClick={onClose} aria-label="Đóng" className="-my-2 grid size-11 shrink-0 place-items-center rounded-lg text-on-wood-soft hover:text-on-wood">
                <XIcon className="size-5" />
              </button>
            )}
          </div>
          <div className="ui-scroll-fade ui-scroll-col -mt-1 -ml-2 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pt-1 pl-2">{children}</div>
          {!reading && (
            <div className="mt-4 flex shrink-0 flex-wrap items-center gap-2">
              {footer}
              <Button className="ml-auto min-h-11 px-8" onClick={onClose}>
                Xong
              </Button>
            </div>
          )}
        </section>
      )}
    </dialog>
  );
}
