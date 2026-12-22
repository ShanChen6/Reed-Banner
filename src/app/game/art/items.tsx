// Biểu tượng vật phẩm: ảnh Shan vẽ (28/11/2026, đã xóa nền, public/art/items/) đặt trong khung tròn nền sơn mài và
// viền đồng như ô trang bị, để đặt cạnh nhau trong Kho đồ, Cửa Hàng và ô Ban thưởng.

import { useId } from "react";

export type ItemArtId = "food" | "stone" | "xpBook" | "ttkBundle" | "ttkTicket";

const ITEM_ART: Readonly<Record<ItemArtId, string>> = {
  food: "/art/items/food.webp",
  stone: "/art/items/stone.webp",
  xpBook: "/art/items/xp-book.webp",
  // Bó Tầm Tướng Ký (Cửa Hàng): túi lụa đỏ đựng bảy viên ngọc bảy hệ, Shan vẽ 15/12/2026.
  ttkBundle: "/art/items/ttk-bundle.webp",
  // Phiếu Tầm Tướng Ký: ảnh tạm SVG, prompt tranh ở project-files art/prompts/icon-phieu-tam-tuong-ky.md (23/12/2026).
  ttkTicket: "/art/items/ttk-ticket.svg",
};

export function ItemIcon({
  id,
  className = "size-12",
}: {
  id: ItemArtId;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const g = (n: string) => `${uid}-${n}`;
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden
      focusable="false"
    >
      <defs>
        <radialGradient id={g("bg")} cx="50%" cy="38%" r="65%">
          <stop offset="0" stopColor="#4a2a18" />
          <stop offset="1" stopColor="#1c110a" />
        </radialGradient>
        <linearGradient id={g("rim")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1d27a" />
          <stop offset="1" stopColor="#8a6214" />
        </linearGradient>
      </defs>
      <circle
        cx="32"
        cy="32"
        r="29"
        fill={`url(#${g("bg")})`}
        stroke={`url(#${g("rim")})`}
        strokeWidth="2.5"
      />
      <image
        href={ITEM_ART[id]}
        x="10"
        y="10"
        width="44"
        height="44"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}
