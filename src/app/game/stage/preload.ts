import type { Element, Profession } from "@/core";
import { partsOf, partUrl, rigFor, standingUrl } from "./rigs";

/**
 * Nạp trước hình động của hai đội ngay ở sảnh chuẩn bị: mã PixiJS và ảnh từng lớp. Vào trận thì nhân vật cử động ngay
 * (Shan 23/12/2026: vào trận phải chờ vài giây mới thấy nhân vật). Lỗi mạng thì bỏ qua, sân khấu tự nạp lại.
 */
export function preloadStage(fighters: readonly { readonly id: string; readonly element: Element; readonly profession: Profession }[]): void {
  void import("pixi.js").catch(() => undefined);
  void import("./puppet").catch(() => undefined);
  for (const f of fighters) {
    const rig = rigFor(f);
    if (!rig) continue;
    for (const src of [standingUrl(rig), ...partsOf(rig).map((p) => partUrl(rig, p))]) new Image().src = src;
  }
}
