"use client";

// Thẻ chọn tướng dùng chung (Shan chốt 13/12/2026, theo mẫu thẻ Doanh Trại): thẻ chữ nhật có tranh bán thân, không lớp nền
// bọc ngoài chân dung tròn. Góc trái trên là icon hệ và icon nghề, góc phải trên là nhãn riêng của màn (đã trong đội, đạo
// quân…) hoặc dấu tích khi đang chọn; dải dưới tranh ghi cấp; tên ở dưới. Dùng ở mọi chỗ chọn tướng: Doanh Trại, hai Tháp,
// Trấn Ải, Quần Hùng, Viễn Chinh, Hợp Kích.

import type { CSSProperties, ReactNode } from "react";
import type { Element, Profession } from "@/core";
import { CheckIcon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ElementIcon, ProfessionIcon } from "./icons";
import { bustUrl, portraitUrl } from "./portrait-data";
import { Portrait } from "./portraits";
import { ELEMENT_NAME, PROFESSION_NAME } from "../battle/labels";

export function HeroPickCard({
  id,
  name,
  element,
  profession,
  level,
  selected,
  disabled = false,
  dimmed = false,
  badge,
  note,
  status,
  onClick,
  title,
  style,
  tabIndex,
  className,
  dataKey,
}: {
  id: string;
  name: string;
  element?: Element;
  profession?: Profession;
  level?: number;
  selected: boolean;
  disabled?: boolean;
  /** Mờ đi nhưng vẫn bấm được (ví dụ tướng đang bị khóa lý do riêng của màn). */
  dimmed?: boolean;
  /** Nhãn góc phải trên; có nhãn thì không vẽ dấu tích. */
  badge?: ReactNode;
  /** Dòng nhỏ dưới tên (vai trò trong đội, lý do không chọn được). */
  note?: ReactNode;
  /** Trạng thái đọc cho trình đọc màn hình (ví dụ "Đang trong đội hình"). */
  status?: string | null;
  onClick: () => void;
  title?: string;
  style?: CSSProperties;
  tabIndex?: number;
  className?: string;
  dataKey?: string;
}) {
  const build = element && profession ? `, ${ELEMENT_NAME[element]}, ${PROFESSION_NAME[profession]}` : "";
  return (
    <button
      type="button"
      data-key={dataKey}
      aria-pressed={selected}
      aria-label={`${name}${level !== undefined ? `, cấp ${level}` : ""}${build}${status ? `, ${status}` : ""}`}
      title={title ?? name}
      disabled={disabled}
      tabIndex={tabIndex}
      onClick={onClick}
      style={style}
      className={cn("ui-pick-card group", dimmed && "is-dimmed", className)}
    >
      <span className="ui-pick-card__art">
        <HeroArt id={id} element={element} profession={profession} />
        {element && profession && <HeroBuildBadges element={element} profession={profession} />}
        {badge ? (
          <span className="ui-pick-card__badge">{badge}</span>
        ) : (
          selected && (
            <span aria-hidden className="ui-pick-card__badge ui-pick-card__check">
              <CheckIcon className="size-3.5" />
            </span>
          )
        )}
        {level !== undefined && <span className="ui-pick-card__level">Cấp {level}</span>}
      </span>
      <span className="ui-pick-card__name">
        {/* Tên một dòng (cắt bớt, đủ tên ở title) để thẻ có dòng ghi chú không cao hơn thẻ khác (Shan 14/12/2026). */}
        <span className="block max-w-full truncate">{name}</span>
        {note && <span className="ui-pick-card__note">{note}</span>}
      </span>
    </button>
  );
}

/** Ảnh thẻ chọn tướng dùng, để danh sách chia trang nạp trước trang kế bên. */
export function heroArtUrls(id: string): string[] {
  const photo = bustUrl(id) ?? portraitUrl(id);
  return photo ? [photo] : [];
}

/** Tranh bán thân của tướng phủ kín khung cha; chưa có tranh thì ảnh chân dung, rồi tới chân dung vẽ. */
export function HeroArt({ id, element, profession }: { id: string; element?: Element; profession?: Profession }) {
  const bust = bustUrl(id);
  const photo = bust ?? portraitUrl(id);
  return photo ? (
    // eslint-disable-next-line @next/next/no-img-element -- tranh bán thân 384px (hoặc chân dung 192px) tĩnh.
    <img src={photo} alt="" loading="eager" decoding="sync" draggable={false} className={cn("size-full object-cover", !bust && "object-top")} />
  ) : (
    <Portrait id={id} element={element ?? "moc"} profession={profession ?? "tuongSi"} className="size-full p-2" />
  );
}

/** Icon hệ và icon nghề xếp dọc ở góc trái trên của thẻ tranh. */
export function HeroBuildBadges({ element, profession }: { element: Element; profession: Profession }) {
  return (
    <span aria-hidden className="ui-pick-card__build">
      <span><ElementIcon element={element} className="size-4" /></span>
      <span><ProfessionIcon profession={profession} className="size-4" /></span>
    </span>
  );
}

/** Lưới thẻ chọn tướng: tự chia cột theo bề rộng (thẻ tối thiểu 6.25rem). */
export const HERO_PICK_GRID = "ui-pick-grid";
