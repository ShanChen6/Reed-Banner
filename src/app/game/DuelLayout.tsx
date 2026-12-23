"use client";

// Bố cục màn cờ hai người (Tam Quân Kỳ, Vây Thành Kỳ): bàn cờ ở giữa, mỗi bên một cột thông tin như bàn cờ thật, người chơi
// bên trái, đối thủ bên phải (Shan 23/11/2026, theo ảnh bàn cờ vây Shan gửi). Bàn co theo chiều cao màn hình để không phải
// cuộn trong lúc chơi, cả ở trang thường và khi phóng to màn chơi. Màn hẹp (dưới lg) xếp dọc: thẻ đối thủ, bàn cờ, thẻ người
// chơi, rồi phần thêm của hai bên.

import type { CSSProperties, ReactNode } from "react";
import { OrnateFrame } from "@/components/game-ui";
import { cn } from "@/lib/cn";
import { usePlayCardExpanded } from "./PlayCard";

export function DuelLayout({
  aspect,
  leftCard,
  leftExtra,
  rightCard,
  rightExtra,
  below,
  className,
  children,
}: {
  /** Tỉ lệ rộng/cao của bàn cờ (kể cả viền), để tính bề ngang tối đa theo chiều cao màn. */
  aspect: number;
  /** Thẻ người chơi (bên trái, màn hẹp thì nằm ngay dưới bàn). */
  leftCard: ReactNode;
  /** Phần thêm bên trái: quân đang chọn, nút thao tác. */
  leftExtra?: ReactNode;
  /** Thẻ đối thủ (bên phải, màn hẹp thì nằm trên bàn). */
  rightCard: ReactNode;
  /** Phần thêm bên phải: nhật ký trận, ghi chú ván. */
  rightExtra?: ReactNode;
  /** Dưới bàn cờ (chọn cách đánh, dòng trạng thái). */
  below?: ReactNode;
  className?: string;
  /** Bàn cờ. */
  children: ReactNode;
}) {
  const expanded = usePlayCardExpanded();
  // Chừa chỗ cho thanh đầu trang (trang thường) hoặc bảng tên và viền khung (phóng to).
  // Điện thoại xoay ngang: khung và thanh đầu trang đều mỏng hơn, chừa ít lại để bàn cao gần hết màn (Shan 23/12/2026).
  const reserve = expanded
    ? "[--duel-reserve:7.5rem] landscape-short:[--duel-reserve:3.5rem]"
    : "[--duel-reserve:8.5rem] sm:max-lg:portrait:[--duel-reserve:27rem] [--duel-frame:3.5rem] landscape-short:[--duel-reserve:5.5rem] landscape-short:[--duel-frame:1.75rem]";
  // Trong khung vừa màn hình (máy tính, ModeScreen fit="scroll") bàn còn co theo phần dưới thẻ (100cqh, chừa viền
  // khung vùng chơi); ngoài khung đó cqh tính theo cửa sổ nên chỉ còn giới hạn theo 100dvh.
  const byWindow = `calc((100dvh - var(--duel-reserve)) * ${aspect})`;
  const style = { "--duel-board-max": expanded ? byWindow : `min(${byWindow}, calc((100cqh - var(--duel-frame)) * ${aspect}))` } as CSSProperties;
  const body = (
    <div
      style={style}
      className={cn(
        "grid min-w-0 gap-3 [grid-template-areas:'rc'_'b'_'lc'_'le'_'re'] lg:items-start lg:gap-x-5",
        "lg:grid-cols-[minmax(14rem,19rem)_minmax(0,1fr)_minmax(14rem,19rem)] lg:grid-rows-[auto_1fr] lg:[grid-template-areas:'lc_b_rc'_'le_b_re']",
        // Máy tính bảng: hai cột thẻ hẹp lại, bàn cờ lấy trước bề ngang (Shan 23/12/2026: bàn chỉ còn 250px).
        "tab-wide:gap-x-3 tab-wide:grid-cols-[minmax(11rem,1fr)_minmax(0,var(--duel-board-max))_minmax(11rem,1fr)]",
        "landscape-short:gap-x-3 landscape-short:grid-cols-[minmax(9rem,1fr)_minmax(0,var(--duel-board-max))_minmax(9rem,1fr)]",
        reserve,
        className,
      )}
    >
      <div className="min-w-0 [grid-area:lc]">{leftCard}</div>
      {leftExtra && <SideExtra area="le">{leftExtra}</SideExtra>}
      <div className="flex min-w-0 flex-col items-center gap-3 [grid-area:b]">
        <div className="w-full max-w-[var(--duel-board-max)]">{children}</div>
        {below}
      </div>
      <div className="min-w-0 [grid-area:rc]">{rightCard}</div>
      {rightExtra && <SideExtra area="re">{rightExtra}</SideExtra>}
    </div>
  );
  // Phóng to thì khung toàn cảnh đã có viền, không lồng thêm khung.
  if (expanded) return body;
  return (
    <OrnateFrame aria-label="Vùng chơi" flush className="p-2 sm:p-4 landscape-short:p-2">
      {body}
    </OrnateFrame>
  );
}

/**
 * Phần thêm một bên. Từ lg phần này không đẩy chiều cao bàn (Shan 14/12/2026: Tam Quân Kỳ cuộn cả khung khi nhật ký dài):
 * lớp trong phủ đúng chỗ còn lại dưới thẻ bên đó và tự cuộn; khối có `data-fill` (nhật ký trận) giãn lấp phần trống.
 */
function SideExtra({ area, children }: { area: "le" | "re"; children: ReactNode }) {
  return (
    <div className={cn("min-w-0 lg:relative lg:min-h-0 lg:self-stretch", area === "le" ? "[grid-area:le]" : "[grid-area:re]")}>
      <div className="flex flex-col gap-3 lg:absolute lg:inset-0 lg:overflow-y-auto lg:overscroll-contain">{children}</div>
    </div>
  );
}

/** Thẻ một bên: chân dung, tên, dòng phụ, đồng hồ. Viền sáng khi tới lượt; `accent` là màu phe (viền trái và nền nhạt). */
export function DuelSideCard({
  portrait,
  name,
  sub,
  clock,
  active,
  status,
  accent,
  children,
}: {
  portrait: ReactNode;
  name: ReactNode;
  sub?: ReactNode;
  /** Chữ đồng hồ (đã định dạng), không có thì ẩn. */
  clock?: string | null;
  active: boolean;
  /** Chữ nhỏ cạnh tên khi tới lượt: "tới lượt", "đang tính". */
  status?: ReactNode;
  accent: string;
  /** Dòng thêm dưới thẻ (bị chiếu, giữ Soái trướng…). */
  children?: ReactNode;
}) {
  return (
    <section
      style={{ "--side": accent } as CSSProperties}
      aria-current={active ? "step" : undefined}
      className={cn(
        "relative flex flex-col gap-2 overflow-hidden rounded-[var(--radius-card,0.75rem)] border p-3 transition-colors max-sm:p-2 landscape-short:p-2",
        "bg-[linear-gradient(135deg,color-mix(in_srgb,var(--side)_38%,transparent),color-mix(in_srgb,var(--side)_12%,transparent)_70%)]",
        active ? "border-frame-gold shadow-[0_0_0_1px_var(--frame-gold),0_0_18px_-4px_var(--frame-gold)]" : "border-frame-line",
      )}
    >
      <div className="flex items-center gap-3 lg:flex-col lg:items-stretch lg:text-center landscape-short:flex-row landscape-short:flex-wrap landscape-short:items-center landscape-short:gap-2 landscape-short:text-left">
        <div className="shrink-0 lg:self-center landscape-short:[&>*]:size-10">{portrait}</div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-lg font-bold text-title-on-wood max-sm:text-base">{name}</p>
          {/* Điện thoại thấp: chỉ còn tên, để bàn cờ và hàng nút cùng nằm trong một màn (Shan 23/12/2026). */}
          {sub && <p className="text-caption text-on-wood-soft [@media(max-width:639px)_and_(max-height:739px)]:hidden">{sub}</p>}
          <p className={cn("min-h-5 text-caption font-semibold text-frame-gold max-sm:sr-only", !active && "invisible")} aria-live="polite">
            {active ? status : " "}
          </p>
        </div>
        {clock != null && (
          <p className={cn("shrink-0 font-mono text-2xl tabular-nums lg:text-3xl landscape-short:text-xl", active ? "text-on-wood" : "text-on-wood-soft")}>{clock}</p>
        )}
      </div>
      {children}
    </section>
  );
}
