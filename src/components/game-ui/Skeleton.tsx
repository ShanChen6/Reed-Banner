import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { OrnateFrame } from "./OrnateFrame";

// Khung xương khi tải (skeleton, Shan yêu cầu 20/11/2026): thay dòng "Đang tải…" bằng các khối gỗ lõm có hình dạng gần
// với nội dung sắp hiện (banner, dãy thẻ, khung danh sách), để người chơi thấy bố cục ngay và nội dung về không làm trang
// nhảy. Kiểu vệt sáng ở `.ui-skeleton` (src/styles/components.css); giảm chuyển động thì đứng yên.

/**
 * Một khối xương. Kích thước đặt bằng className (h-*, w-*). `inset`: khối tối như ô lõm, dùng cho thẻ, chip và nút nằm
 * thẳng trên mặt gỗ sáng của khung màn (khối thường cùng màu gỗ nên chìm mất).
 */
export function Skeleton({ className, inset }: { className?: string; inset?: boolean }) {
  return <span aria-hidden className={cn("ui-skeleton", inset && "ui-skeleton--inset", className)} />;
}

/** Dòng chữ đang tải đặt ngay trong câu (ô hạng, số liệu): cao bằng một dòng chữ. */
export function SkeletonText({ className }: { className?: string }) {
  return <Skeleton className={cn("inline-block h-[1lh] w-32 max-w-full align-top", className)} />;
}

/** Nhãn cho trình đọc màn hình: khung xương chỉ là hình, nên luôn kèm một câu "đang tải". */
function Status({ label }: { label: string }) {
  return <span className="sr-only">{label}</span>;
}

/** Khung danh sách: tiêu đề, mô tả và vài dòng. */
function FrameSkeleton({ rows }: { rows: number }) {
  return (
    <div className="ui-frame-inset flex flex-col gap-3 p-4 sm:p-5">
      <Skeleton className="h-6 w-44 max-w-[70%]" />
      <Skeleton className="h-4 w-72 max-w-[90%]" />
      <div className="mt-1 flex flex-col gap-2">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    </div>
  );
}

/** Thẻ Hướng dẫn đang tải: một khung trải hết bề ngang, dòng mục tiêu, các mục luật xếp dọc, nút trang ở đáy. */
function GuideSkeleton() {
  return (
    <OrnateFrame as="div" className="flex flex-col gap-3 max-sm:hidden xl:min-h-0 xl:flex-1">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-[48rem] max-w-[90%]" />
      </div>
      {[5, 3, 3].map((lines, i) => (
        <div key={i} className={cn("ui-frame-inset flex flex-col gap-2.5 p-3", i === 2 && "fit-short:hidden")}>
          <Skeleton className="h-5 w-24" />
          {Array.from({ length: lines }, (_, j) => (
            <Skeleton key={j} className={cn("h-3.5", j % 2 ? "w-3/5" : "w-1/2")} />
          ))}
        </div>
      ))}
      <div className="mt-auto flex items-center justify-center gap-3 pt-2 max-xl:hidden">
        <Skeleton className="size-11" />
        <Skeleton className="h-4 w-16" />
        <Skeleton className="size-11" />
      </div>
    </OrnateFrame>
  );
}

/** Khung điện thoại (Shan 19/12/2026, theo giao diện app): một khung chơi cao kín tới đáy màn. */
function PhoneSkeleton() {
  return (
    <div className="ui-frame-inset flex flex-1 flex-col gap-3 p-3.5 sm:hidden">
      <Skeleton className="h-6 w-40 max-w-[70%]" />
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-14" />
      ))}
    </div>
  );
}

/** Bề rộng các chip số liệu bên phải tên chế độ, lặp lại khi nhiều hơn. */
const CHIP_WIDTH = ["w-24", "w-20", "w-28"] as const;

/**
 * Màn chế độ đang tải: dòng tên (tên thật, câu mô tả và chip là xương), hàng thẻ chia đều, rồi phần chơi truyền qua
 * `children` cho đúng từng màn (SceneSkeleton ở src/app/game, Shan 23/12/2026). `chrome={false}` khi màn đã tự vẽ dòng
 * tên và thẻ. Không truyền `children` thì phần chơi là hai cột đều.
 */
export function ModeSkeleton({ label = "Đang tải…", title, chips = 2, tabs = 3, chrome = true, ruled = false, guide = false, children }: {
  label?: string;
  title?: string;
  /** Số chip số liệu bên phải tên chế độ. */
  chips?: number;
  /** Số thẻ; 0 khi màn không có hàng thẻ (Cửa Hàng, Hợp Kích). */
  tabs?: number;
  chrome?: boolean;
  /** Dưới hàng thẻ có vạch kẻ, thẻ cao hơn một chút (khung Sử ký của Bình Loạn). */
  ruled?: boolean;
  /**
   * Màn sẽ mở ở thẻ Hướng dẫn (lần đầu vào chế độ trong phiên, `guideFirst`): phần dưới thẻ là khung Hướng dẫn thay cho
   * các cột chơi (Shan 15/12/2026). Điện thoại (cầm dọc, xoay ngang) không có thẻ Hướng dẫn nên vẫn vẽ khung chơi.
   */
  guide?: boolean;
  /** Phần chơi từ 640px trở lên. */
  children?: ReactNode;
}) {
  return (
    <div role="status" className="flex flex-col gap-4 max-sm:min-h-[calc(100dvh-5.5rem)] max-sm:gap-3 xl:min-h-0 xl:flex-1 xl:gap-3 fit-short:gap-2.5">
      <Status label={label} />
      {chrome && (
        <>
          <div className="flex justify-end gap-2 sm:hidden">
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
          <div className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-2 max-sm:hidden", ruled ? "px-3 pt-1.5" : "px-1")}>
            <div className="min-w-0">
              {title ? <p aria-hidden className="ui-title-on-wood text-2xl leading-tight font-bold tracking-wide uppercase">{title}</p> : <Skeleton className="h-7 w-52" />}
              <p className="text-caption [@media(max-height:899px)]:hidden"><SkeletonText className="w-[28rem]" /></p>
            </div>
            <div className="flex gap-1.5">
              {Array.from({ length: chips }, (_, i) => (
                <Skeleton key={i} inset className={cn("h-7 rounded-full", CHIP_WIDTH[i % CHIP_WIDTH.length])} />
              ))}
            </div>
          </div>
          {tabs > 0 && (
            <div className={cn("flex gap-2", ruled && "border-b border-frame-line-soft pb-3 sm:*:h-12")}>
              {Array.from({ length: tabs }, (_, i) => (
                <Skeleton key={i} inset className={cn("h-11 flex-1 max-sm:w-11 max-sm:flex-none", i === 0 && "max-sm:w-32", i === tabs - 1 && "max-sm:ml-auto")} />
              ))}
            </div>
          )}
        </>
      )}
      <PhoneSkeleton />
      {guide && <div className="contents sm:landscape-short:hidden"><GuideSkeleton /></div>}
      <div className={guide ? "hidden sm:landscape-short:contents" : "contents max-sm:hidden"}>
        {children ?? (
          <div className="grid gap-3.5 xl:min-h-0 xl:flex-1 xl:grid-cols-2 xl:grid-rows-[minmax(0,1fr)]">
            {Array.from({ length: 2 }, (_, i) => (
              <OrnateFrame key={i} as="div" className="flex min-h-48 flex-col gap-3 xl:min-h-0">
                <Skeleton className="h-6 w-40 max-w-[70%]" />
                {Array.from({ length: 4 }, (_, j) => (
                  <Skeleton key={j} className="h-14" />
                ))}
              </OrnateFrame>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Màn thông tin đang tải (Nhiệm vụ, Ban Thưởng, Hợp Kích, Cửa Hàng): vài khung danh sách. Cao ít nhất một màn hình, để
 * footer nằm dưới không hiện ra giữa màn rồi bị đẩy xuống khi nội dung về (layout nhảy). Có `error` thì hiện câu báo lỗi.
 */
export function ModeLoading({ error, label = "Đang tải…", sections = 3, tabs = 0 }: {
  error?: string | null;
  label?: string;
  sections?: number;
  /** Điện thoại (Shan 19/12/2026): số ô icon trên hàng thẻ của màn thật (Cửa Hàng 3, Nhiệm vụ 4), vẽ trước các khung. */
  tabs?: number;
}) {
  if (error)
    return (
      <p role="alert" className="min-h-dvh py-24 text-center text-on-wood-soft">
        {error}
      </p>
    );
  return (
    <div role="status" className="flex min-h-dvh flex-col gap-4 sm:gap-5">
      <Status label={label} />
      {tabs > 0 && (
        <div className="ui-frame-inset flex gap-2 p-2 sm:hidden">
          {Array.from({ length: tabs }, (_, i) => (
            <Skeleton key={i} className="h-12 flex-1" />
          ))}
        </div>
      )}
      {Array.from({ length: sections }, (_, i) => (
        <FrameSkeleton key={i} rows={i === 0 ? 2 : 3} />
      ))}
    </div>
  );
}
