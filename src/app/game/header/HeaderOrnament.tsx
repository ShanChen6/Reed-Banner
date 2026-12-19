// Hoa văn đồng cổ của thanh header chung (ảnh nền trong suốt Shan vẽ, public/art/ui/header/ornaments/): hai góc
// đặt ở hai đầu thanh, giữ nguyên màu đồng gốc. Chỉ để trang trí:
// aria-hidden, không nhận chuột, giữ đúng tỉ lệ ảnh (đặt chiều cao, chiều rộng tự theo).

import Image from "next/image";

const DIR = "/art/ui/header/ornaments";

/** Kích thước thật của ảnh, để next/image giữ tỉ lệ. Góc hiện cao khoảng 58px nên lưu cao 160px (đủ nét ở màn 2–3x),
 * WebP thay PNG 256px: 18 KB thay vì 120 KB cho mỗi lần vào /game (19/12/2026). */
const ORNAMENTS = {
  "corner-left": { w: 161, h: 160 },
  "corner-right": { w: 172, h: 160 },
} as const;

export type HeaderOrnamentKind = keyof typeof ORNAMENTS;

export function HeaderOrnament({ kind, className = "" }: { kind: HeaderOrnamentKind; className?: string }) {
  const { w, h } = ORNAMENTS[kind];
  return (
    <Image
      src={`${DIR}/header-${kind}.webp`}
      alt=""
      aria-hidden
      width={w}
      height={h}
      unoptimized
      draggable={false}
      className={`pointer-events-none w-auto max-w-none select-none ${className}`}
    />
  );
}
