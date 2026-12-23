import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FrameCorners } from "./FrameCorners";
import { OrnateFrame } from "./OrnateFrame";

// Khung màn chế độ dùng chung (đồng bộ UI 05/11/2026, docs/05-ui-ux/design-system/theme.md).
// Header chung đã hiện tên màn, nên banner chỉ giữ tranh, nhãn nhỏ, một câu mô tả và vài số liệu của chế độ.

/** Mọi màn chế độ dùng một bề rộng nội dung duy nhất (MODE_CONTENT_WIDTH) để lề trái/phải thẳng hàng khi chuyển màn. */
export const MODE_CONTENT_WIDTH = "max-w-7xl 2xl:max-w-[90rem] 3xl:max-w-[105rem]";

export function ModeScreen({
  children,
  className,
  label,
  card,
  fit,
}: {
  children: ReactNode;
  className?: string;
  /** @deprecated Bỏ từ 06/11/2026: mọi màn cùng một bề rộng; giữ để màn cũ không lỗi biên dịch. */
  wide?: boolean;
  label?: string;
  /** Màn chế độ chơi: bọc banner, tab và nội dung trong một đại card như Bình Loạn (16/11/2026). */
  card?: boolean;
  /**
   * Vừa một màn hình (Shan chốt 28/11/2026): từ 1280px khung cao bằng cửa sổ, card gọn lề; nội dung bên trong tự chia
   * chỗ (cột cao bằng hàng, danh sách chia trang). Hẹp hơn thì trang cuộn như cũ.
   * `"scroll"` (30/11/2026, docs/05-ui-ux/design-system/theme.md mục "Vừa một màn hình"): màn chưa dựng riêng bố cục
   * vừa khung; banner và thẻ giữ chỗ, phần nội dung dưới thẻ tự cuộn trong khung (ModeGuideTabs fit), nên khung được
   * thấp hơn mức tối thiểu 668px của màn dựng riêng.
   */
  fit?: boolean | "scroll";
}) {
  return (
    <main aria-label={label} className={cn("ui-mode-screen", fit && "ui-mode-fit", fit === "scroll" && "ui-mode-fit-scroll", className)}>
      <div className={cn("mx-auto flex w-full flex-col gap-4 sm:gap-5", MODE_CONTENT_WIDTH)}>
        {card ? <ModeCard className={fit ? FIT_CARD_CLASS : undefined}>{children}</ModeCard> : children}
      </div>
    </main>
  );
}

/** Lề trong và khoảng cách gọn của đại card khi màn vừa một màn hình (máy tính thấp còn gọn hơn). */
const FIT_CARD_CLASS = "xl:gap-3 xl:p-5 fit-short:gap-2.5 fit-short:px-4 fit-short:py-3.5";

/** Đại card của màn chế độ: khung gỗ viền đồng, góc hoa văn, như khung Sử ký của Bình Loạn. */
export function ModeCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-slot="mode-card" className={cn("ui-mode-card flex min-w-0 flex-col gap-4 p-0 sm:gap-5 sm:p-7", className)}>
      <FrameCorners size="size-6" />
      {children}
    </div>
  );
}

export interface ModeStat {
  readonly label: string;
  readonly value: ReactNode;
  /** Icon thay chữ nhãn (nhãn vẫn đọc qua chữ ẩn), ví dụ đồng hồ cho "Thời gian". */
  readonly icon?: ReactNode;
}

export interface ModeBannerProps {
  /** Tên chế độ: luôn có cho trình đọc màn hình; chỉ hiện chữ to khi `showTitle`. */
  readonly title: string;
  readonly showTitle?: boolean;
  readonly kicker?: string;
  readonly description?: ReactNode;
  /** Đường dẫn tranh trong public/ (thường /art/home/<chế độ>.webp). */
  readonly art?: string;
  /** Vị trí tranh (object-position), mặc định giữa. */
  readonly artPosition?: string;
  readonly stats?: readonly ModeStat[];
  /** false: điện thoại không hiện dải chỉ số trên cùng, vì chỉ số đã có trong màn (Shan 23/12/2026: nhường chỗ cho bàn chơi). */
  readonly phoneStats?: boolean;
  /** Nút/điều khiển bên phải banner. */
  readonly actions?: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string;
  /**
   * Dòng tiêu đề gọn thay banner tranh (màn vừa một màn hình, như đầu khung Bình Loạn): tên chế độ, `tagline`, chỉ số
   * thành chip. Màn tự bật theo DESKTOP_FIT_QUERY.
   */
  readonly compact?: boolean;
  /** Một dòng mô tả ngắn dưới tên khi `compact`. */
  readonly tagline?: string;
  /**
   * Màn `ModeScreen fit="scroll"`: dưới 1280px là banner tranh, từ 1280px (và cửa sổ cực thấp như điện thoại xoay ngang,
   * cao ≤500px) tự thành dòng tiêu đề gọn, chỉ bằng CSS nên không nháy khi tải. Dòng phụ lấy `tagline`, không có thì lấy `description` nếu là chữ.
   */
  readonly fit?: boolean;
}

export function ModeBanner(props: ModeBannerProps) {
  const { title, showTitle, kicker, description, art, artPosition, stats, phoneStats = true, actions, children, className, compact, tagline, fit } = props;
  if (fit)
    return (
      <>
        <ModeBanner {...props} fit={false} compact={false} className={cn("xl:hidden [@media(max-height:500px)]:hidden", className)} />
        <ModeBanner {...props} fit={false} compact tagline={tagline ?? (typeof description === "string" ? description : undefined)}
          className={cn("max-xl:[@media(min-height:500.02px)]:hidden", className)} />
      </>
    );
  if (compact)
    return (
      <header data-slot="mode-banner-compact" className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-1", className)}>
        <div className="min-w-0">
          <h1 className="ui-title-on-wood text-2xl leading-tight font-bold tracking-wide uppercase">{title}</h1>
          {tagline && <p className="text-caption text-on-wood-soft [@media(max-height:899px)]:hidden">{tagline}</p>}
        </div>
        {(stats?.length || actions) && (
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {stats && (
              <dl className="flex flex-wrap items-center gap-1.5 text-sm">
                {stats.map((s) => (
                  <div key={s.label} className="ui-frame-inset flex items-baseline gap-1.5 rounded-full px-3 py-1">
                    <dt className="text-on-wood-soft">{s.icon ? <><span aria-hidden className="inline-flex self-center">{s.icon}</span><span className="sr-only">{s.label}</span></> : s.label}</dt>
                    <dd className="font-bold text-title-on-wood">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {actions}
          </div>
        )}
      </header>
    );
  // Điện thoại (Shan chọn 16/12/2026, kiểu app): bỏ banner tranh ở mọi chế độ, tên chế độ đã ở header. Chỉ số và nút
  // của banner thu thành một dải chip nhỏ để không mất thông tin. Nút của banner (như Doanh Trại) bỏ, vì thanh tab dưới
  // đã có lối đi (Shan 16/12/2026, gọn bớt cho vừa một màn).
  const phoneStrip = (
    // Một hàng (gọn cho vừa một màn): chip nhỏ, không xuống dòng; nhiều chip thì cuộn ngang trong lề.
    <div data-slot="mode-banner-phone" className={cn("fade-x flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] empty:hidden sm:hidden [&>*]:shrink-0 [&>:first-child]:ml-auto", className)}>
      {stats?.map((s) => (
        <div key={s.label} className="ui-frame-inset flex items-baseline gap-1 rounded-full px-2.5 py-0.5 text-caption whitespace-nowrap">
          <span className="text-on-wood-soft">{s.icon ? <><span aria-hidden className="inline-flex self-center">{s.icon}</span><span className="sr-only">{s.label}</span></> : s.label}</span>
          <span className="font-bold text-title-on-wood">{s.value}</span>
        </div>
      ))}
    </div>
  );
  return (
    <>
    <h1 className="sr-only sm:hidden">{title}</h1>
    {phoneStats && stats?.length ? phoneStrip : null}
    <OrnateFrame level="hero" flush className={cn(art && "min-h-36 sm:min-h-44 max-xl:sm:min-h-28", "max-sm:hidden", className)}>
      {art && (
        <>
          <Image src={art} alt="" fill priority sizes="(min-width: 1280px) 1280px, 100vw" className="-z-10 object-cover"
            style={artPosition ? { objectPosition: artPosition } : undefined} />
          <div aria-hidden className="ui-mode-banner-shade absolute inset-0 -z-10" />
        </>
      )}
      <div className={cn("relative flex h-full flex-col justify-end gap-3 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-7 max-xl:sm:px-6 max-xl:sm:py-4", art ? "min-h-36 p-5 sm:min-h-44 max-xl:sm:min-h-28" : "sm:min-h-28")}>
        <div className="min-w-0 max-w-2xl">
          {kicker && <p className="text-kicker text-frame-gold">{kicker}</p>}
          <h1 className={showTitle ? "ui-title-on-wood mt-1 text-2xl font-bold sm:text-3xl" : "sr-only"}>{title}</h1>
          {description && <p className="mt-1 text-[0.95rem] leading-relaxed text-on-wood sm:text-base">{description}</p>}
          {children}
        </div>
        {(stats?.length || actions) && (
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap sm:justify-end">
            {stats?.map((s) => (
              <div key={s.label} className="ui-frame-inset min-w-20 px-3 py-1.5 text-center backdrop-blur-sm">
                <div className="flex justify-center text-caption text-on-wood-soft">{s.icon ? <><span aria-hidden>{s.icon}</span><span className="sr-only">{s.label}</span></> : s.label}</div>
                <div className="font-bold text-title-on-wood">{s.value}</div>
              </div>
            ))}
            {actions}
          </div>
        )}
      </div>
    </OrnateFrame>
    </>
  );
}

/** Tiêu đề khối bên trong khung: chữ 20px màu vàng nhạt, mô tả tùy chọn. */
export function SectionTitle({ children, description, action, id, as: Tag = "h2" }: { children: ReactNode; description?: ReactNode; action?: ReactNode; id?: string; as?: "h2" | "h3" }) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div>
        <Tag id={id} className="ui-title-on-wood text-title">{children}</Tag>
        {description && <p className="mt-0.5 text-caption text-on-wood-soft">{description}</p>}
      </div>
      {action}
    </div>
  );
}
