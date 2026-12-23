// Chế độ nào đã qua màn Hướng dẫn trong lần vào này. Tách khỏi ModeGuide.tsx để khung chờ (SceneSkeleton) dùng được mà
// không kéo cả nội dung Hướng dẫn vào gói khung màn.

import type { GuideScene } from "./modeGuides";

/**
 * Vào một chế độ từ Chiến Trường thì gặp Hướng dẫn trước (Shan chốt 19/11/2026); đã bấm "Vào chơi" thì quay lại màn sau
 * một trận vẫn ở thẻ Chơi. Về Chiến Trường thì xóa để lần vào sau lại gặp Hướng dẫn. Tải lại trang cũng xóa (bộ nhớ
 * trong phiên chạy).
 */
const entered = new Set<GuideScene>();

/** Gọi khi về Chiến Trường: lần vào chế độ tiếp theo mở Hướng dẫn trước. */
export function resetModeGuides(): void {
  entered.clear();
}

/** Chế độ còn phải mở Hướng dẫn trước không. */
export function guideFirst(scene: GuideScene): boolean {
  return !entered.has(scene);
}

/** Đánh dấu đã qua Hướng dẫn của chế độ. */
export function markGuideSeen(scene: GuideScene): void {
  entered.add(scene);
}
