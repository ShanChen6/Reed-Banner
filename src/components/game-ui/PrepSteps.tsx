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
