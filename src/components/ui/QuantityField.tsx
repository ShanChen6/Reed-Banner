"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Input } from "./input";

/**
 * Ô số lượng dùng chung (Shan 23/12/2026): bớt, gõ số, thêm và nút "Tối đa". Số báo ra `onChange` luôn là số nguyên trong
 * min..max; đang gõ thì ô được để trống, rời ô thì hiện lại số đang giữ. Nút Mua, Bán, Dùng nằm ở nơi gọi.
 */
export function QuantityField({ value, min = 1, max, onChange, disabled = false, label = "Số lượng", hideLabel = false, showMax = true, className }: {
  value: number;
  min?: number;
  /** Mức cao nhất đang chọn được; nhỏ hơn `min` thì coi như `min`. */
  max: number;
  onChange: (n: number) => void;
  disabled?: boolean;
  label?: string;
  /** Nhãn chỉ dành cho trình đọc màn hình (nơi gọi đã ghi tên món bên cạnh). */
  hideLabel?: boolean;
  showMax?: boolean;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const top = Math.max(min, max);
  const set = (n: number) => {
    setDraft(null);
    onChange(Math.min(top, Math.max(min, n)));
  };
  const step = "size-11 shrink-0 px-0 text-lg";
  return (
    <div data-slot="quantity" className={cn("flex flex-wrap items-center gap-2", className)}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mr-auto"}>{label}</label>
      <div className="flex items-center gap-1.5">
        <Button variant="secondary" className={step} aria-label={`Bớt một, ${label}`} disabled={disabled || value <= min} onClick={() => set(value - 1)}>
          −
        </Button>
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="min-h-11 w-16 px-1 text-center text-base tabular-nums"
          disabled={disabled}
          value={draft ?? value}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
            if (digits !== "" && Number(digits) >= min) set(Number(digits));
            else setDraft(digits);
          }}
          onBlur={() => setDraft(null)}
        />
        <Button variant="secondary" className={step} aria-label={`Thêm một, ${label}`} disabled={disabled || value >= top} onClick={() => set(value + 1)}>
          +
        </Button>
        {showMax && (
          <Button variant="secondary" className="min-h-11 shrink-0 px-3" disabled={disabled || value >= top} onClick={() => set(top)}>
            Tối đa
          </Button>
        )}
      </div>
    </div>
  );
}
