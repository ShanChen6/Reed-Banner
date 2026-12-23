"use client";

// Máy tính bảng chỉ chơi màn ngang (Shan chốt 24/12/2026: "không hỗ trợ dọc nữa do các chế độ chơi cũng toang màn ngang"). Cầm dọc
// thì cả game nhường chỗ cho lời mời xoay máy; xoay ngang là lời mời tự đóng, ván đang chơi còn nguyên. Máy cho khóa hướng (Android)
// có nút xoay luôn. Cửa sổ trình duyệt hẹp trên máy tính (chuột) không tính là máy tính bảng.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { canLockLandscape, goLandscape } from "@/lib/landscape";
import { UPRIGHT_TABLET, useMediaQuery } from "@/lib/useMediaQuery";

const noop = () => () => {};

export function RotateInvite() {
  const upright = useMediaQuery(UPRIGHT_TABLET);
  const canLock = useSyncExternalStore(noop, canLockLandscape, () => false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  // Hộp modal của trình duyệt đứng trên cả hộp thoại và vùng chơi phóng to đang mở, và khóa mọi thứ phía sau.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (upright && !dialog.open) dialog.showModal?.();
    if (!upright && dialog.open) dialog.close();
  }, [upright]);

  return (
    <dialog ref={ref} aria-labelledby="rotate-invite-title" onCancel={(e) => e.preventDefault()} className="rotate-invite text-on-wood">
      <div className="flex flex-col items-center gap-5 px-8 text-center">
        <svg viewBox="0 0 120 120" aria-hidden className="size-40 text-frame-gold" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <g className="rotate-invite__device">
            <rect x="36" y="22" width="48" height="76" rx="6" />
            <path d="M56 91h8" />
          </g>
          <path d="M14 74a50 50 0 0 0 32 32M106 46a50 50 0 0 0-32-32" opacity={0.7} />
          <path d="M37 109l9-3-4-9M83 11l-9 3 4 9" opacity={0.7} />
        </svg>
        <h2 id="rotate-invite-title" className="ui-title-on-wood text-3xl font-bold">Xoay máy nằm ngang</h2>
        <p className="max-w-md text-lg">Cờ Lau trên máy tính bảng chơi ở màn ngang. Xoay máy là vào tiếp ngay chỗ đang dở.</p>
        {canLock && !failed && (
          <Button size="lg" onClick={() => void goLandscape().then((r) => setFailed(!r.locked))}>Xoay ngang giúp tôi</Button>
        )}
        {failed && <p className="text-on-wood-soft">Máy đang khóa hướng. Tắt khóa xoay màn hình rồi xoay máy.</p>}
      </div>
    </dialog>
  );
}
