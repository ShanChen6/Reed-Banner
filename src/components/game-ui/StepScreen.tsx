"use client";

// Màn bước toàn màn hình trên điện thoại (Shan chọn 15/12/2026, "toàn màn như app"): khi vào một bước chọn (chọn đội,
// chọn đối thủ…), lớp này phủ kín màn, che header game, banner, thẻ chế độ và thanh tab dưới. Chỉ còn thanh trên mỏng
// (nút quay lại góc trái, tên chế độ và tên bước, nút phụ như "?" bên phải), phần cố định đầu thân (ô đã chọn, bộ lọc),
// thân tự cuộn ở giữa, và thanh nút dính đáy trong tầm ngón cái. Trang phía sau không cuộn theo.

import { useEffect, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

export interface StepScreenProps {
  /** Tên chế độ, luôn hiện để biết đang ở đâu. */
  readonly title: string;
  /** Tên bước hoặc ngữ cảnh (ví dụ "Tầng 11, chọn đội"). */
  readonly subtitle?: ReactNode;
  /** Nút quay lại góc trái. */
  readonly onBack: () => void;
  readonly backLabel?: string;
  /** Nút phụ góc phải (ví dụ nút "?" mở Hướng dẫn). */
  readonly aside?: ReactNode;
  /** Phần cố định dưới thanh trên, không cuộn theo thân. */
  readonly toolbar?: ReactNode;
  /** Thanh nút dính đáy. */
  readonly footer?: ReactNode;
  readonly children: ReactNode;
  /**
   * Bọc phần cố định và thân trong một khung (Shan chọn 16/12/2026 cho màn chọn đội): chỉ thân cuộn bên trong khung,
   * tướng không trôi qua mép màn. Mặc định bật.
   */
  readonly card?: boolean;
  readonly className?: string;
}

export function StepScreen({ title, subtitle, onBack, backLabel = "Quay lại", aside, toolbar, footer, children, card = true, className }: StepScreenProps) {
  const id = useId();
  const [host, setHost] = useState<HTMLElement | null>(null);
  // Esc như nút quay lại (bàn phím, nút lùi của trình đọc màn hình); hộp thoại mở trên màn bước tự giữ Esc của nó.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("dialog[open]")) return;
      onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cổng chỉ có sau khi gắn vào trang
    setHost(document.body);
    // Khóa cuộn trang phía sau để chỉ thân màn bước cuộn.
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, []);
  if (!host) return null;
  return createPortal(
    <section aria-labelledby={`${id}-title`} data-slot="step-screen"
      className={cn(card ? "bg-wood-lo" : "ui-surface-wood", "fixed inset-0 z-50 flex h-dvh flex-col text-on-wood", className)}>
      <header className="flex shrink-0 items-center gap-2 border-b border-frame-line-soft px-2 pt-[env(safe-area-inset-top)]">
        <button type="button" onClick={onBack} aria-label={backLabel}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg text-on-wood hover:text-title-on-wood">
          <ArrowLeftIcon className="size-6" />
        </button>
        <div className="min-w-0 flex-1 py-1.5">
          <h1 id={`${id}-title`} className="ui-title-on-wood truncate font-serif text-lg leading-tight font-bold uppercase tracking-wide">{title}</h1>
          {subtitle && <p className="truncate text-caption text-on-wood-soft">{subtitle}</p>}
        </div>
        {aside && <div className="flex shrink-0 items-center gap-1">{aside}</div>}
      </header>
      {card ? (
        <div className="flex min-h-0 flex-1 flex-col px-3 py-3">
          {/* Nền màn tối hơn và khung có vạch vàng trong để card bọc nổi rõ (Shan 17/12/2026: trước chỉ thấy bốn góc, nền card lẫn nền màn). */}
          <div data-slot="step-card" className="ui-frame ui-frame--raised flex min-h-0 flex-1 flex-col overflow-hidden">
            {toolbar && <div className="flex shrink-0 flex-col gap-2.5 border-b border-frame-line-soft p-2.5">{toolbar}</div>}
            <div className="ui-scroll-fade min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain p-2.5">{children}</div>
          </div>
        </div>
      ) : (
        <>
          {toolbar && <div className="flex shrink-0 flex-col gap-2.5 border-b border-frame-line-soft px-3 py-2.5">{toolbar}</div>}
          <div className="ui-scroll-fade min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain px-3 py-3">{children}</div>
        </>
      )}
      {footer && (
        <div className="flex shrink-0 items-center gap-3 border-t border-frame-line-soft px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          {footer}
        </div>
      )}
    </section>,
    host,
  );
}
