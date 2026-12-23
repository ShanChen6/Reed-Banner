import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { OrnateFrame } from "./OrnateFrame";

// Khung xương khi tải (skeleton, Shan yêu cầu 20/11/2026): thay dòng "Đang tải…" bằng các khối gỗ lõm có hình dạng gần
// với nội dung sắp hiện (banner, dãy thẻ, khung danh sách), để người chơi thấy bố cục ngay và nội dung về không làm trang
// nhảy. Kiểu vệt sáng ở `.ui-skeleton` (src/styles/components.css); giảm chuyển động thì đứng yên.

/**
 * Một khối xương. Kích thước đặt bằng className (h-*, w-*). `inset`: khối tối như ô lõm, dùng cho thẻ, chip và nút nằm
 * thẳng trên mặt gỗ sáng của khung màn (khối thường cùng màu gỗ nên chìm mất).
 */
export function Skeleton({ className, inset, style }: { className?: string; inset?: boolean; style?: CSSProperties }) {
  return <span aria-hidden style={style} className={cn("ui-skeleton", inset && "ui-skeleton--inset", className)} />;
}

/** Dòng chữ đang tải đặt ngay trong câu (ô hạng, số liệu): cao bằng một dòng chữ. */
export function SkeletonText({ className }: { className?: string }) {
  return <Skeleton className={cn("inline-block h-[1lh] w-32 max-w-full align-top", className)} />;
}

/** Nhãn cho trình đọc màn hình: khung xương chỉ là hình, nên luôn kèm một câu "đang tải". */
function Status({ label }: { label: string }) {
  return <span className="sr-only">{label}</span>;
}

/** Thẻ Hướng dẫn đang tải: một khung trải hết bề ngang, dòng mục tiêu, các mục luật xếp dọc, nút trang ở đáy. */
function GuideSkeleton() {
  return (
    <OrnateFrame as="div" className="ui-tab-body flex flex-col gap-3 max-sm:hidden xl:min-h-0 xl:flex-1">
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

/** Khung điện thoại mặc định (Shan 19/12/2026, theo giao diện app): một khung chơi cao kín tới đáy màn. */
const PHONE_DEFAULT = (
  <OrnateFrame as="div" className="flex flex-1 flex-col gap-3">
    <Skeleton className="h-6 w-40 max-w-[70%]" />
    {Array.from({ length: 6 }, (_, i) => (
      <Skeleton key={i} className="h-12" />
    ))}
  </OrnateFrame>
);

/** Bề rộng các chip số liệu bên phải tên chế độ, lặp lại khi nhiều hơn. */
const CHIP_WIDTH = ["w-24", "w-20", "w-28"] as const;

function Chips({ n }: { n: number }) {
  return Array.from({ length: n }, (_, i) => <Skeleton key={i} inset className={cn("h-7 shrink-0 rounded-full", CHIP_WIDTH[i % CHIP_WIDTH.length])} />);
}

/** Banner tranh ở máy tính bảng cầm dọc (640–1279px): hai dòng chữ bên trái, các ô chỉ số bên phải. */
function BannerSkeleton({ chips, className }: { chips: number; className?: string }) {
  return (
    <OrnateFrame as="div" level="hero" flush className={cn("hidden sm:max-xl:flex", className)}>
      <div className="flex min-h-28 flex-1 items-end justify-between gap-3 px-6 py-4">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-4 max-w-md" />
          <Skeleton className="h-4 w-3/5 max-w-xs" />
        </div>
        <div className="flex shrink-0 gap-2">{Array.from({ length: chips }, (_, i) => <Skeleton key={i} inset className="h-14 w-20" />)}</div>
      </div>
    </OrnateFrame>
  );
}

/**
 * Màn chế độ đang tải, mỗi cỡ màn vẽ đúng bố cục thật của cỡ đó (Shan 23/12/2026): máy tính và máy tính bảng xoay ngang là
 * dòng tên, hàng thẻ rồi phần chơi; máy tính bảng cầm dọc có banner tranh thay dòng tên; điện thoại cầm dọc là dải chip, thẻ
 * icon và `phone`; điện thoại xoay ngang là cột thẻ icon bên trái, phần chơi bên phải. `chrome={false}` khi màn đã tự vẽ dòng
 * tên và thẻ. Không truyền `children` thì phần chơi là hai cột đều.
 */
export function ModeSkeleton({ label = "Đang tải…", title, chips = 2, tabs = 3, chrome = true, ruled = false, guide = false, guideTab = true, bannerClassName, phoneChips = chips, phone = PHONE_DEFAULT, children }: {
  label?: string;
  title?: string;
  /** Số chip số liệu bên phải tên chế độ. */
  chips?: number;
  /** Số thẻ; 0 khi màn không có hàng thẻ (Cửa Hàng, Hợp Kích). */
  tabs?: number;
  chrome?: boolean;
  /** Khung Sử ký của Bình Loạn: cỡ màn nào cũng có dòng tên và hàng thẻ ngang, dưới thẻ có vạch kẻ. */
  ruled?: boolean;
  /**
   * Màn sẽ mở ở thẻ Hướng dẫn (lần đầu vào chế độ trong phiên, `guideFirst`): phần dưới thẻ là khung Hướng dẫn thay cho
   * các cột chơi (Shan 15/12/2026). Điện thoại (cầm dọc, xoay ngang) không có thẻ Hướng dẫn nên vẫn vẽ khung chơi.
   */
  guide?: boolean;
  /** Thẻ cuối là Hướng dẫn: ở điện thoại là nút "?" nằm riêng bên phải. */
  guideTab?: boolean;
  /** Chiều cao banner ở máy tính bảng cầm dọc khi câu mô tả dài hơn hai dòng. */
  bannerClassName?: string;
  /** Số chip trên dải chỉ số ở điện thoại; 0 khi màn không có dải này. */
  phoneChips?: number;
  /** Phần chơi ở điện thoại cầm dọc. */
  phone?: ReactNode;
  /** Phần chơi từ 640px trở lên. */
  children?: ReactNode;
}) {
  const rail = chrome && !ruled && tabs > 0;
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col gap-4 max-sm:min-h-[calc(100dvh-5.5rem)] max-sm:gap-3 sm:max-xl:gap-5 xl:min-h-0 xl:flex-1 xl:gap-3 fit-short:gap-2.5",
        // Điện thoại xoay ngang: khung màn là lưới hai cột (globals.css), khung chờ chiếm cả lưới rồi tự chia.
        chrome && !ruled && "landscape-short:col-span-full! landscape-short:row-span-full!",
        rail && "landscape-short:grid! landscape-short:grid-cols-[2.75rem_minmax(0,1fr)] landscape-short:grid-rows-[minmax(0,1fr)]",
      )}
    >
      <Status label={label} />
      {chrome && (
        <>
          {!ruled && phoneChips > 0 && <div className="flex justify-end gap-1.5 overflow-hidden sm:hidden"><Chips n={phoneChips} /></div>}
          {!ruled && <BannerSkeleton chips={chips} className={bannerClassName} />}
          <div className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-2", ruled ? "px-3 pt-1.5 sm:flex-nowrap" : "px-1 max-xl:hidden landscape-short:hidden!")}>
            <div className={cn("min-w-0", ruled && "landscape-short:hidden")}>
              {title ? <p aria-hidden className="ui-title-on-wood text-2xl leading-tight font-bold tracking-wide uppercase">{title}</p> : <Skeleton className="h-7 w-52" />}
              <p className="text-caption [@media(max-height:899px)]:hidden"><SkeletonText className="w-[28rem]" /></p>
            </div>
            <div className="flex gap-1.5 max-sm:ml-auto"><Chips n={chips} /></div>
          </div>
          {tabs > 0 && (
            <div className={cn("flex gap-2", ruled ? "border-b border-frame-line-soft pb-3 *:h-12" : "landscape-short:flex-col")}>
              {Array.from({ length: tabs }, (_, i) => {
                const last = guideTab && i === tabs - 1;
                return (
                  <Skeleton key={i} inset className={cn("h-11 flex-1", ruled ? last && "max-sm:w-11 max-sm:flex-none" : "landscape-short:flex-none",
                    !ruled && (last ? "max-sm:w-11 max-sm:flex-none" : tabs > 4 && "max-sm:w-32 max-sm:flex-none"))} />
                );
              })}
            </div>
          )}
        </>
      )}
      <div className="flex flex-1 flex-col gap-3 sm:hidden">{phone}</div>
      {guide && <div className="contents sm:landscape-short:hidden"><GuideSkeleton /></div>}
      <div
        className={cn(
          guide ? "hidden" : "contents max-sm:hidden",
          !guide && chrome && "ui-tab-body sm:max-xl:flex sm:max-xl:flex-col sm:max-xl:gap-4",
          "landscape-short:flex! landscape-short:min-h-0 landscape-short:min-w-0 landscape-short:flex-1 landscape-short:flex-col landscape-short:gap-2",
        )}
      >
        {children ?? (
          <div className="grid gap-3.5 xl:min-h-0 xl:flex-1 xl:grid-cols-2 xl:grid-rows-[minmax(0,1fr)]">
            {Array.from({ length: 2 }, (_, i) => (
              <OrnateFrame key={i} as="div" className="flex min-h-48 flex-col gap-3 overflow-hidden xl:min-h-0">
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
