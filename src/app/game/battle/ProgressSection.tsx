"use client";
// Khu tiến trình dưới bàn cờ của Thao Luyện có lưu (hồ sơ trong localStorage): cấp và kỹ năng, trang bị, cửa hàng. Giao Tranh
// chỉ có nút đổi phó tướng ở sảnh, còn lại chỉnh ở Doanh Trại.

import {
  MAIN_ID,
  newProfile,
  type BattleState,
  type Profile,
  type ProfileAction,
  type Element,
  type Profession,
} from "@/core";

import ProgressPanel from "./ProgressPanel";
import GearPanel from "./GearPanel";
import ShopPanel from "./ShopPanel";

export interface ProgressSectionProps {
  readonly changeProfile: (p: Profile) => void;
  /** Hệ và nghề Đinh Bộ Lĩnh đang chọn ở màn chơi thử. */
  readonly element: Element;
  readonly profession: Profession;
  readonly profile: Profile;
  readonly profileAction: (a: ProfileAction) => Promise<string | null>;
  readonly started: boolean;
  readonly state: BattleState;
}

export function ProgressSection({
  changeProfile,
  element,
  profession,
  profile,
  profileAction,
  started,
  state,
}: ProgressSectionProps) {
  return (
    <div
      className="flex w-full flex-col gap-3"
    >
      <div className="ui-frame-inset rounded-lg p-3">
        <ShopPanel
          profile={profile}
          locked={started && state.winner === null}
          onAction={profileAction}
        />
      </div>

      <GearPanel
        noShop={false}
        profile={{ ...profile, element, profession }}
        teamIds={[MAIN_ID, ...profile.team]}
        locked={started && state.winner === null}
        onAction={profileAction}
      />
      <ProgressPanel
        profile={{ ...profile, element }}
        teamIds={[MAIN_ID, ...profile.team]}
        locked={started && state.winner === null}
        storage="lưu trên trình duyệt này"
        onAction={profileAction}
        onReset={() => changeProfile(newProfile())}
      />
    </div>
  );
}
