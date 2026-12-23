// Khóa màn hình nằm ngang bằng Screen Orientation API. Chỉ chạy khi trang đang toàn màn hình và do một lần chạm gọi tới: Android
// và Chrome trên máy tính bảng khóa được, iPhone, iPad không cho web khóa hướng nên chỗ gọi phải có cách khác (lời mời xoay máy).

type LockableOrientation = ScreenOrientation & { lock?: (o: "landscape") => Promise<void> };

const orientationOf = () => screen.orientation as LockableOrientation | undefined;

export const canLockLandscape = () =>
  typeof orientationOf()?.lock === "function" && document.fullscreenEnabled === true && typeof document.documentElement.requestFullscreen === "function";

/** Khóa ngang khi trang đã toàn màn hình. Máy không cho thì lặng lẽ bỏ qua. */
export async function lockLandscape(): Promise<boolean> {
  try {
    await orientationOf()!.lock!("landscape");
    return true;
  } catch {
    return false;
  }
}

export const unlockOrientation = () => orientationOf()?.unlock?.();

/** Phóng cả trang ra toàn màn hình rồi khóa ngang. `entered`: chính lần gọi này đã bật toàn màn hình. */
export async function goLandscape(): Promise<{ readonly entered: boolean; readonly locked: boolean }> {
  let entered = false;
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      entered = true;
    }
  } catch {
    return { entered, locked: false };
  }
  return { entered, locked: await lockLandscape() };
}
