"use client";

// Ô chọn bằng icon (Shan 16/12/2026, điện thoại: bộ lọc hệ, nghề làm dropdown hiện icon đang chọn). Nút gọn chỉ icon và
// mũi tên; bấm mở bảng hai cột icon kèm tên ngay dưới nút. Thẻ <select> gốc không vẽ được ảnh nên tự dựng: listbox,
// phím mũi tên đi qua các mục, Enter chọn, Esc hoặc chạm ngoài thì đóng.

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronDownIcon } from "./icons";

export interface IconOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly icon: ReactNode;
  /** Không chọn được (ví dụ bị cấm), hiện mờ. */
  readonly disabled?: boolean;
}

export interface IconDropdownProps<T extends string> {
  readonly label: string;
  readonly value: T;
  readonly options: readonly IconOption<T>[];
  readonly onChange: (value: T) => void;
  /** Bảng mở canh mép phải nút (nút nằm sát mép phải màn). */
  readonly alignEnd?: boolean;
  /** Hiện tên mục đang chọn cạnh icon (mặc định chỉ icon). */
  readonly showLabel?: boolean;
  readonly className?: string;
  readonly disabled?: boolean;
  /** "sm": cao bằng ô chọn nhỏ (hàng lọc dày), vẫn 44px khi chạm bằng ngón tay. */
  readonly uiSize?: "sm" | "md";
}

export function IconDropdown<T extends string>({ label, value, options, onChange, alignEnd, showLabel, className, disabled, uiSize = "md" }: IconDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0]!;

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    list.current?.focus();
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (v: T) => {
    if (options.find((o) => o.value === v)?.disabled) return;
    onChange(v);
    setOpen(false);
    root.current?.querySelector("button")?.focus();
  };
  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const step = { ArrowDown: 2, ArrowUp: -2, ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step !== undefined) {
      e.preventDefault();
      setActive((i) => (i + step + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(options[active]!.value);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      root.current?.querySelector("button")?.focus();
    } else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={root} className={cn("relative", className)}>
      <button
        type="button"
        className={cn("ui-select flex w-full items-center gap-1.5 rounded-control px-2.5", uiSize === "sm" ? "min-h-9 pointer-coarse:min-h-11 [&_[data-icon]>*]:size-5" : "min-h-11")}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${label}: ${current.label}`}
        title={`${label}: ${current.label}`}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            show();
          }
        }}
      >
        <span aria-hidden data-icon className="grid shrink-0 place-items-center [&>*]:size-6">{current.icon}</span>
        {showLabel && <span className="min-w-0 flex-1 truncate text-left text-sm">{current.label}</span>}
        <ChevronDownIcon aria-hidden className={cn("ml-auto size-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul
          ref={list}
          id={id}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onListKey}
          className={cn(
            "ui-frame absolute top-full z-40 mt-1 grid w-max min-w-full max-w-[calc(100vw-2rem)] grid-cols-2 gap-1 p-1.5 shadow-lg outline-none",
            alignEnd ? "right-0" : "left-0",
          )}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={o.value === value}
              aria-disabled={o.disabled || undefined}
              onClick={() => pick(o.value)}
              onPointerEnter={() => setActive(i)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-sm text-on-wood",
                o.disabled && "cursor-not-allowed opacity-40 line-through",
                o.value === value ? "bg-frame-gold/20 ring-1 ring-frame-gold" : i === active && "bg-frame-gold/10",
              )}
            >
              <span aria-hidden className="grid shrink-0 place-items-center [&>*]:size-6">{o.icon}</span>
              <span className="whitespace-nowrap">{o.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
