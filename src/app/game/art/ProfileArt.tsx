"use client";

import { useState } from "react";
import type { Element, Profession } from "@/core";
import { Portrait } from "./portraits";
import { portraitUrl } from "./portrait-data";
import { FIGURES } from "./figures";

/**
 * Tranh lớn ở hồ sơ: ưu tiên tranh phong thái, thiếu thì ảnh đứng, thiếu nữa thì chân dung tròn. Thử lần lượt
 * theo thư mục tranh của nhân vật nên tranh mới thêm tự hiện, không cần sửa danh sách.
 *
 * `figure`: đặt tranh phong thái theo bảng FIGURES để các nhân vật to bằng nhau; khung cha phải `relative` và tự cắt
 * phần tràn. `className` lúc đó chỉ còn cho hiệu ứng (bóng đổ), không quyết định kích thước.
 */
export function ProfileArt({
  id,
  element,
  profession,
  className,
  fallbackClassName,
  figure = false,
}: {
  id: string;
  element: Element;
  profession: Profession;
  className?: string;
  fallbackClassName?: string;
  figure?: boolean;
}) {
  const dir = portraitUrl(id)?.replace(/\/[^/]+$/, "");
  const candidates = dir ? [`${dir}/style.webp`, `${dir}/standing.webp`] : [];
  const [failed, setFailed] = useState<{ id: string; count: number }>({ id, count: 0 });
  const tried = failed.id === id ? failed.count : 0;
  const src = candidates[tried];
  if (!src) return <Portrait id={id} element={element} profession={profession} className={fallbackClassName} />;
  const spot = figure && tried === 0 && dir ? FIGURES[dir.slice(dir.lastIndexOf("/") + 1)] : undefined;
  const place = figure
    ? spot
      ? "absolute bottom-0 left-1/2 w-auto max-w-none"
      : "absolute inset-0 m-auto size-full object-contain object-bottom"
    : "";
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh nhỏ, cần onError để lùi sang ảnh khác.
    <img
      key={src}
      src={src}
      alt=""
      draggable={false}
      className={`${place} ${className ?? ""}`}
      style={spot && { height: `${spot[0]}%`, translate: `-${spot[1]}% 0` }}
      onError={() => setFailed({ id, count: tried + 1 })}
    />
  );
}
