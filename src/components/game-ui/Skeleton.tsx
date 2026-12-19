import { cn } from "@/lib/cn";

// Khung xương khi tải (skeleton, Shan yêu cầu 20/11/2026): thay dòng "Đang tải…" bằng các khối gỗ lõm có hình dạng gần
// với nội dung sắp hiện (banner, dãy thẻ, khung danh sách), để người chơi thấy bố cục ngay và nội dung về không làm trang
// nhảy. Kiểu vệt sáng ở `.ui-skeleton` (src/styles/components.css); giảm chuyển động thì đứng yên.

/** Một khối xương. Kích thước đặt bằng className (h-*, w-*). */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn("ui-skeleton", className)} />;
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

/** Bố cục phần chơi của màn chế độ từ 1280px, để khung xương khớp màn thật (Shan 14/12/2026). */
type ModeSkeletonLayout = "three" | "split" | "wide" | "side" | "map";

const LAYOUT_COLS: Record<ModeSkeletonLayout, string> = {
  // Ba cột: tháp/đội | giữa | chọn tướng (Thí Luyện, Thiên Mệnh, Trấn Ải, Nhật Lệnh, Viễn Chinh).
  three: "xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.3fr)]",
  // Hai cột đều (Công trạng, sảnh cờ).
  split: "xl:grid-cols-2",
  // Trái hẹp, phải rộng (Quần Hùng Phá Doanh 2:3).
  wide: "xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
  // Cột điều khiển hẹp bên trái, bàn chơi bên phải (Do Thám, Khai Lộ).
  side: "xl:grid-cols-[16rem_minmax(0,1fr)]",
  // Bản đồ lớn bên trái, cột việc bên phải (Hành Thương Ký, Bình Loạn).
  map: "xl:grid-cols-[minmax(0,1fr)_minmax(25rem,32%)]",
};

/** Một cột trong phần chơi: khung lõm cao hết cột, vài dòng ở đầu. */
function ColumnSkeleton({ rows, art = false, className }: { rows: number; art?: boolean; className?: string }) {
  return (
    <div className={cn("ui-frame-inset flex min-h-48 flex-col gap-3 p-3.5 xl:min-h-0", className)}>
      {art ? (
        <Skeleton className="min-h-56 flex-1" />
      ) : (
        <>
          <Skeleton className="h-6 w-40 max-w-[70%]" />
          {Array.from({ length: rows }, (_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </>
      )}
    </div>
  );
}

/** Thẻ Hướng dẫn đang tải: một khung trải hết bề ngang, dòng mục tiêu, các mục luật xếp dọc, nút trang ở đáy. */
function GuideSkeleton() {
  return (
    <div className="ui-frame-inset flex flex-col gap-3 p-4 max-sm:hidden xl:min-h-0 xl:flex-1">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-4 w-[48rem] max-w-[90%]" />
      </div>
      {[5, 4].map((lines, i) => (
        <div key={i} className="flex flex-col gap-2.5 rounded-lg border border-frame-line-soft p-3">
          <Skeleton className="h-5 w-28" />
          {Array.from({ length: lines }, (_, j) => (
            <Skeleton key={j} className={cn("h-4", j % 2 ? "w-3/5" : "w-1/2")} />
          ))}
        </div>
      ))}
      <div className="mt-auto flex justify-center gap-2 pt-2 max-xl:hidden">
        <Skeleton className="size-11" />
        <Skeleton className="h-11 w-20" />
        <Skeleton className="size-11" />
      </div>
    </div>
  );
}

/**
 * Màn chế độ chơi đang tải (Quần Hùng, Nhật Lệnh, các tháp, Trấn Ải, Viễn Chinh, Hành Thương Ký…). Theo giao diện vừa
 * khung (14/12/2026): banner gọn một hàng (tên, mô tả, chip số liệu), hàng thẻ chia đều bề ngang, rồi phần chơi chia cột
 * cao hết khung theo `layout`. `chrome={false}` khi màn đã tự vẽ banner và thẻ (Tầm Tướng Ký), chỉ còn phần chơi.
 */
export function ModeSkeleton({ label = "Đang tải…", tabs = 3, layout = "three", chrome = true, guide = false }: {
  label?: string;
  tabs?: number;
  layout?: ModeSkeletonLayout;
  chrome?: boolean;
  /**
   * Màn sẽ mở ở thẻ Hướng dẫn (lần đầu vào chế độ trong phiên, `guideFirst` của ModeGuide): phần dưới thẻ là một khung
   * Hướng dẫn (mục tiêu, các mục luật) thay cho các cột chơi (Shan 15/12/2026). Điện thoại không có thẻ Hướng dẫn nên
   * vẫn vẽ cột chơi.
   */
  guide?: boolean;
}) {
  const cols = layout === "three" ? 3 : 2;
  // Điện thoại (Shan 19/12/2026, theo giao diện app): không banner, chỉ dải chip số liệu căn phải; hàng thẻ là các ô icon
  // vuông, thẻ Hướng dẫn tách về mép phải; dưới là một khung chơi cao kín tới đáy màn (như lớp phone-grow).
  return (
    <div role="status" className="flex flex-col gap-3.5 max-sm:min-h-[calc(100dvh-5.5rem)] max-sm:gap-3 xl:min-h-0 xl:flex-1">
      <Status label={label} />
      {chrome && (
        <>
          <div className="flex justify-end gap-2 sm:hidden">
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3 max-sm:hidden">
            <div className="flex min-w-0 flex-col gap-2">
              <Skeleton className="h-7 w-52 max-w-[70vw]" />
              <Skeleton className="h-4 w-96 max-w-[85vw]" />
            </div>
            <div className="flex gap-2 max-sm:hidden">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-8 w-24 rounded-full" />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {Array.from({ length: tabs }, (_, i) => (
              <Skeleton key={i} className={cn("h-11 flex-1 max-sm:w-12 max-sm:flex-none", i === tabs - 1 && "max-sm:ml-auto")} />
            ))}
          </div>
        </>
      )}
      {guide && <GuideSkeleton />}
      <div className={cn("grid gap-3.5 max-sm:flex max-sm:flex-1 max-sm:flex-col xl:min-h-0 xl:flex-1 xl:grid-rows-[minmax(0,1fr)]", LAYOUT_COLS[layout], guide && "sm:hidden")}>
        {Array.from({ length: cols }, (_, i) => (
          <ColumnSkeleton key={i} rows={i === 0 ? 3 : 4} art={layout === "map" ? i === 0 : layout === "side" ? i === 1 : false}
            className={i === 0 ? "max-sm:flex-1" : "max-sm:hidden"} />
        ))}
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
