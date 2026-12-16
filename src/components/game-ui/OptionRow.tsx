"use client";

// Hàng lựa chọn gọn trên điện thoại (Shan 16/12/2026, "thẻ gọn, chi tiết bấm mở"): tên, một dòng chỉ số, nút hành động
// bên phải. Bấm phần chữ mở bảng trượt có đủ mô tả và tùy chọn. Màn có nhiều thẻ lớn xếp dọc (Quần Hùng Thư Hùng,
// Trận Đồ Tranh kỳ) dùng hàng này dưới 640px, từ 640px giữ thẻ lớn.

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { BottomSheet } from "./BottomSheet";

export interface OptionRowProps {
  readonly title: ReactNode;
  /** Một dòng chỉ số hoặc trạng thái, cắt "…" khi dài. */
  readonly summary?: ReactNode;
  /** Nút hành động chính bên phải (Chơi, Tìm...). */
  readonly action?: ReactNode;
  /** Nội dung bảng trượt khi bấm hàng; không có thì hàng không mở gì. */
  readonly detail?: ReactNode;
  /** Nút dính đáy bảng trượt (thường là hành động chính lặp lại). */
  readonly detailFooter?: ReactNode;
  /** Tranh nhỏ bên trái (thumbnail). */
  readonly art?: ReactNode;
  readonly className?: string;
  /** Mở sẵn bảng trượt (ví dụ form có lỗi vừa gửi về). */
  readonly defaultOpen?: boolean;
}

export function OptionRow({ title, summary, action, detail, detailFooter, art, className, defaultOpen = false }: OptionRowProps) {
  const [open, setOpen] = useState(defaultOpen);
  const text = (
    <>
      {art && <span aria-hidden className="size-12 shrink-0 overflow-hidden rounded-lg [&>img]:size-full [&>img]:object-cover">{art}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-serif text-base font-bold text-title-on-wood">{title}</span>
        {summary && <span className="block truncate text-caption text-on-wood-soft">{summary}</span>}
      </span>
      {detail && <span aria-hidden className="shrink-0 text-frame-gold">›</span>}
    </>
  );
  return (
    <div className={cn("ui-frame-inset flex min-h-16 items-center gap-2 rounded-lg p-2", className)}>
      {detail ? (
        <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="flex min-h-12 min-w-0 flex-1 items-center gap-2 text-left">
          {text}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-2">{text}</div>
      )}
      {action && <div className="shrink-0">{action}</div>}
      {detail && (
        <BottomSheet open={open} onClose={() => setOpen(false)} title={title} footer={detailFooter}>
          {open && detail}
        </BottomSheet>
      )}
    </div>
  );
}
