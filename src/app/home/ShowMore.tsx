"use client";

// Danh sách dài trên điện thoại chỉ hiện 4 mục đầu, nút "Xem thêm" mở hết (Shan 15/12/2026: landing điện thoại quá dài).
// Mọi mục vẫn nằm trong HTML (máy tìm kiếm đọc đủ); từ 640px luôn hiện hết, không có nút.

import { Children, useState, type ReactNode } from "react";

const SHOWN = 4;

export default function ShowMore({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const hidden = Children.count(children) - SHOWN;
  return (
    <>
      <div className={`${className ?? ""} ${open ? "" : "max-sm:[&>*:nth-child(n+5)]:hidden"}`}>{children}</div>
      {!open && hidden > 0 && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fx-btn-ghost mx-auto mt-3 flex rounded-lg px-5 py-2.5 font-semibold text-title-on-wood sm:hidden"
        >
          {label} ({hidden})
        </button>
      )}
    </>
  );
}
