// Phần tính của bộ lọc tướng dùng chung (HeroFilterBar.tsx vẽ): hàm thuần để test được.

import type { Element, Profession } from "@/core";

export interface HeroFilter {
  readonly query: string;
  readonly element: Element | "all";
  readonly profession: Profession | "all";
}

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

/**
 * Lọc theo tên (không dấu), hệ và nghề. `anyBuild` (Đinh Bộ Lĩnh đổi được bộ) khớp mọi hệ, nghề, và hiện ĐÚNG hệ, nghề
 * đang lọc vì bấm lúc đó là ông mang bộ ấy (Shan 23/12/2026: lọc hệ khác mà thẻ vẫn ghi hệ cũ).
 */
export function filterHeroes<T extends { readonly name: string; readonly element?: Element; readonly profession?: Profession; readonly anyBuild?: boolean }>(
  items: readonly T[],
  query: string,
  element: Element | "all",
  profession: Profession | "all",
): T[] {
  const q = fold(query.trim());
  return items
    .filter((h) =>
      (!q || fold(h.name).includes(q)) &&
      (h.anyBuild || element === "all" || h.element === element) &&
      (h.anyBuild || profession === "all" || h.profession === profession))
    .map((h) => (h.anyBuild && (element !== "all" || profession !== "all")
      ? { ...h, element: element === "all" ? h.element : element, profession: profession === "all" ? h.profession : profession }
      : h));
}
