"use client";

import { useState, type ReactNode } from "react";
import { PHONE_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { Button } from "@/components/ui";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import { OrnateFrame } from "./OrnateFrame";
import { SectionTitle } from "./ModeScreen";

/**
 * Màn chuẩn bị theo bước trên điện thoại (Shan chọn 12/12/2026): dưới 640px mỗi bước một màn thay vì xếp chồng mọi
 * khung thành trang dài. `on` cho biết đang chia bước (điện thoại và màn đang ở trạng thái chuẩn bị); `at(i)` cho biết
 * khung của bước i có hiện không (khi không chia bước thì mọi khung đều hiện).
 */
export function usePrepSteps(count: number, active = true) {
  const phone = useMediaQuery(PHONE_QUERY);
  const [index, setIndex] = useState(0);
  const on = phone && active;
  const go = (next: number) => {
    setIndex(Math.max(0, Math.min(count - 1, next)));
    requestAnimationFrame(() => window.scrollTo({ top: 0 }));
  };
  return { on, index, count, go, at: (i: number) => !on || index === i, label: `Bước ${index + 1}/${count}` } as const;
}

/** Nút chính của bước, dính đáy trong tầm ngón cái (`.ui-action-bar`), kèm một dòng tóm tắt bên trái. */
export function PrepStepBar({ summary, children }: { summary?: ReactNode; children: ReactNode }) {
  return (
    <div className="ui-action-bar flex items-center gap-3">
      <div className="min-w-0 flex-1 text-sm text-on-wood-soft">{summary}</div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}

/** Nút sang bước kế. */
export function PrepNextButton({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <Button disabled={disabled} onClick={onClick} className="min-h-11">
      {children} <ArrowRightIcon className="size-5" />
    </Button>
  );
}

/** Bước sau thu đội đã chọn thành một dải chân dung (children), nút quay lại bước chọn đội. */
export function PrepTeamStrip({ title = "Đội hình", description, editLabel = "Sửa đội", onEdit, children }: {
  title?: ReactNode;
  description?: ReactNode;
  editLabel?: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <OrnateFrame as="section" aria-label={typeof title === "string" ? title : "Đội hình"} className="flex flex-col gap-3">
      <SectionTitle as="h2" description={description}
        action={(
          <Button variant="secondary" className="min-h-11" onClick={onEdit}>
            <ArrowLeftIcon className="size-5" /> {editLabel}
          </Button>
        )}>
        {title}
      </SectionTitle>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </OrnateFrame>
  );
}

/** Nút về bước trước, đứng cạnh nút Tiếp trong thanh đáy (Shan 15/12/2026). */
export function PrepBackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="secondary" onClick={onClick} className="min-h-11" aria-label="Quay lại bước trước">
      <ArrowLeftIcon className="size-5" />
    </Button>
  );
}

/**
 * Thanh bước ở đỉnh (Shan 15/12/2026: "thanh bước 1/2/3"): mỗi bước một ô số kèm tên, bước đang làm sáng, bước đã qua
 * bấm được để quay lại. Chỉ hiện khi đang chia bước (`prep.on`).
 */
export function PrepStepTrail({ prep, labels }: { prep: ReturnType<typeof usePrepSteps>; labels: readonly string[] }) {
  if (!prep.on) return null;
  return (
    <ol aria-label={prep.label} className="flex items-center gap-1.5">
      {labels.map((label, i) => {
        const now = i === prep.index;
        const done = i < prep.index;
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-1.5">
            <button
              type="button"
              disabled={!done}
              aria-current={now ? "step" : undefined}
              onClick={() => prep.go(i)}
              className={`flex min-h-11 min-w-0 flex-1 items-center gap-1.5 rounded-lg border px-2 text-left text-caption font-semibold transition ${
                now ? "border-frame-gold-hi bg-black/40 text-frame-gold-hi" : done ? "border-frame-line text-on-wood hover:border-frame-gold" : "border-frame-line-soft text-on-wood-soft"
              }`}
            >
              <span className={`grid size-6 shrink-0 place-items-center rounded-full font-bold ${now ? "bg-frame-gold-hi text-ink" : "bg-black/40"}`}>{i + 1}</span>
              <span className="truncate">{label}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
