// Nhạc và âm thanh nền theo phân cảnh /game (docs/05-ui-ux/campaign/audio-todo/02-architecture-and-assets.md mục 5.4, 5.5).
//
// `SELF`: phân cảnh tự lo nhạc của mình (Trận Đồ theo màn, trận đánh theo loại trận, Sử Lộ theo mê cung hay trận trùm, Do Thám, Khai Lộ theo chế độ) nên khung chung không đụng tới.
// `ROTATION` (Shan chốt 12/12/2026): mọi phân cảnh còn lại, kể cả trang giới thiệu, dùng chung một vòng xoay nhạc nền `MUSIC_ROTATION`.
// Đổi màn không ngắt bài; vào trận (nhạc riêng) rồi quay ra thì phát tiếp đúng chỗ.

import type { Scene } from "../scene";
import type { AmbienceId, MusicId } from "./cues";

export const SELF = "self" as const;
export const ROTATION = "rotation" as const;

/** Nhạc nền các chế độ, lần lượt xen vào giữa các lượt tiếng sáo. */
const MODE_TRACKS: readonly MusicId[] = [
  "atlas",
  "daily",
  "trade",
  "expedition",
  "tam_tuong_ky",
  "dien_trang_ky",
  "tam_quan_ky",
  "vay_thanh_ky",
  "tower_trial",
  "tower_destiny",
  "arena",
  "survival",
];

/** Thứ tự vòng xoay: tiếng sáo làng quê (`home`) được ưu tiên, phát xen kẽ sau mỗi bài chế độ, hết thì quay lại đầu. */
export const MUSIC_ROTATION: readonly MusicId[] = MODE_TRACKS.flatMap((t) => ["home", t] as const);

export interface SceneSound {
  readonly music: typeof ROTATION | typeof SELF;
  readonly ambience: AmbienceId | null;
}

const SHARED: SceneSound = { music: ROTATION, ambience: null };

/** Âm thanh của một phân cảnh: phân cảnh tự lo nhạc, còn lại dùng vòng xoay chung (bản đồ chiến dịch thêm âm thanh nền). */
export function soundOfScene(scene: Scene): SceneSound {
  switch (scene) {
    case "CAMPAIGN":
      return { music: ROTATION, ambience: "atlas" };
    case "FORMATION":
    case "PLAYING":
    case "PRACTICE":
    case "SU_LO":
    case "DO_THAM":
    case "KHAI_LO":
      return { music: SELF, ambience: null };
    default:
      return SHARED;
  }
}
