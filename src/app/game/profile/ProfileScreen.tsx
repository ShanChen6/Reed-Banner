"use client";

// Phân cảnh PROFILE, hiển thị là "Doanh Trại": tải hồ sơ từ server, gửi thao tác (applyProfileAction ở @/core,
// server kiểm tra lại) và dựng Barracks. Giữ tên file và đường dẫn /game/profile để link cũ không hỏng.

import { MODE_CONTENT_WIDTH, OrnateFrame, Skeleton } from "@/components/game-ui";
import Barracks from "./Barracks";
import { useProfile } from "./useProfile";

export default function ProfileScreen() {
  const { profile, loadError, busy, message, act } = useProfile();

  if (!profile) {
    return (
      <main className="barracks ui-mode-screen ui-mode-fit ui-mode-fit-scroll">
        <div className={`mx-auto w-full ${MODE_CONTENT_WIDTH}`}>
          {loadError ? (
            <p role="alert" className="py-24 text-center text-[var(--on-wood-soft)]">Chưa mở được Doanh Trại. Xin tải lại trang.</p>
          ) : (
            <BarracksSkeleton />
          )}
        </div>
      </main>
    );
  }
  return <Barracks profile={profile} busy={busy} message={message} onAction={act} />;
}

/**
 * Doanh Trại đang tải (Shan 15/12/2026: khung xương cũ không giống màn thật): cùng khung với Barracks — hàng ba thẻ bên
 * trái và ba nút bên phải, dưới là cột danh sách tướng (ô tìm, lọc, lưới thẻ) và cột chi tiết (tên, tranh, chỉ số) tỉ
 * lệ 38:62, cao hết khung từ 1280px.
 */
function BarracksSkeleton() {
  return (
    <OrnateFrame level="raised" className="flex flex-col gap-3 p-4 sm:p-6 xl:h-[var(--mode-fit-h)] xl:min-h-0">
      <div role="status" className="contents">
        <span className="sr-only">Đang mở Doanh Trại…</span>
        <div className="flex flex-wrap items-center gap-2">
          {/* Điện thoại (Shan 19/12/2026): ba ô icon vuông, nút Hợp Kích ở mép phải, như hàng thẻ thật. */}
          <div className="flex min-w-0 flex-[1_1_22rem] gap-1.5 sm:max-w-[34rem]">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-11 flex-1 max-sm:w-16 max-sm:flex-none" />
            ))}
            <Skeleton className="ml-auto h-11 w-24 sm:hidden" />
          </div>
          <div className="ml-auto flex gap-2 max-sm:hidden">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-10 w-14 rounded-full" />
          </div>
        </div>
        <div className="grid gap-3 lg:h-[max(32rem,calc(100dvh-14rem))] lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)] xl:h-auto xl:min-h-0 xl:flex-1">
          <div className="ui-frame-inset flex flex-col gap-2.5 p-3 xl:min-h-0">
            <Skeleton className="h-7 w-40" />
            <div className="flex flex-col gap-2.5 max-sm:flex-row max-sm:gap-2">
              <Skeleton className="h-10 max-sm:h-11 max-sm:flex-1" />
              <Skeleton className="h-10 max-sm:hidden" />
              <Skeleton className="size-11 sm:hidden" />
              <Skeleton className="size-11 sm:hidden" />
            </div>
            <Skeleton className="h-5 w-28 sm:hidden" />
            <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2 max-sm:grid-cols-3 max-sm:gap-1.5">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="aspect-[3/4]" />
              ))}
            </div>
          </div>
          <div className="ui-frame-inset flex flex-col gap-3 p-3 max-lg:hidden xl:min-h-0">
            <Skeleton className="h-8 w-80 max-w-full" />
            <Skeleton className="h-16" />
            <Skeleton className="min-h-56 flex-1" />
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </OrnateFrame>
  );
}
