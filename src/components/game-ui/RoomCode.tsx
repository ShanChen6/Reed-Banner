"use client";
// Mã phòng kèm nút sao chép, dùng chung cho mọi chế độ mời bạn bằng mã (Shan 23/12/2026).

import { useState } from "react";
import { Button, CheckIcon, CopyIcon } from "@/components/ui";

/** Chép vào bộ nhớ tạm; trình duyệt chặn Clipboard API (trang không https) thì dùng cách chọn chữ rồi chép. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  }
}

export function RoomCode({ code, testId }: { code: string; testId?: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const copy = async () => {
    setState((await copyText(code)) ? "done" : "failed");
    window.setTimeout(() => setState("idle"), 2000);
  };
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
      <span className="text-caption text-on-wood-soft">Mã phòng</span>
      <span data-testid={testId} className="font-mono text-3xl font-bold tracking-[0.3em] text-frame-gold select-all">{code}</span>
      <Button variant="secondary" size="sm" className="min-w-32 gap-1.5" onClick={() => void copy()}>
        {state === "done" ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
        {state === "done" ? "Đã sao chép" : state === "failed" ? "Chưa chép được" : "Sao chép"}
      </Button>
      <span className="sr-only" role="status">{state === "done" ? "Đã sao chép mã phòng" : ""}</span>
    </div>
  );
}
