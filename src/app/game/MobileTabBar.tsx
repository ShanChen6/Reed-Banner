"use client";

// Thanh tab dưới trên điện thoại (Shan chọn 3C, 21/11/2026): 5 mục Chiến trường, Nhiệm vụ, Doanh trại, Cửa hàng, Thêm.
// Giao diện theo mẫu Shan gửi 15/12/2026: nền gỗ tối viền hoa văn vàng, icon vẽ tay, mục đang mở sáng nền và có hoa
// văn thoi dưới đáy (.ui-tab-bar trong components.css).
// Chỉ hiện ở các màn trung tâm (TAB_BAR_SCENES), ẩn trong màn chế độ, màn trận và màn giải đố. Từ 640px không hiện.
// "Thêm" mở bảng trượt đáy với các tiện ích còn lại của mục Quân vụ ở Chiến trường.
// Shan 15/12/2026: năm mục rộng bằng nhau, chữ nhỏ để icon nổi. Shan 16/12/2026: nền bỏ tranh, vẽ theo khung card
// (gỗ, viền vàng, vạch trong, hai góc hoa văn trên); thanh tự ẩn khi cuộn xuống và hiện lại ngay khi vuốt ngược lên (useHideOnScroll).

import { useEffect, useState } from "react";
import { BottomSheet, FrameCorner } from "@/components/game-ui";
import { UtilityGlyph, type UtilityIcon } from "./MenuScene";
import type { Scene } from "./scene";
import { SceneLink } from "./SceneContext";

/** Các màn có thanh tab dưới. */
export const TAB_BAR_SCENES: ReadonlySet<Scene> = new Set<Scene>(["MENU", "QUESTS", "PROFILE", "SHOP", "LEADERBOARD", "TIERS", "COMBOS", "ACCOUNT"]);

/** Icon vẽ tay của thanh (Shan 15/12/2026, nền trong sẵn): public/art/ui/nav/<tên>.webp, bản sáng <tên>-on.webp. */
type NavArt = "battlefield" | "quests" | "camp" | "shop" | "more";

const TABS: readonly { scene: Scene; title: string; art: NavArt }[] = [
  { scene: "MENU", title: "Chiến trường", art: "battlefield" },
  { scene: "QUESTS", title: "Nhiệm vụ", art: "quests" },
  { scene: "PROFILE", title: "Doanh trại", art: "camp" },
  { scene: "SHOP", title: "Cửa hàng", art: "shop" },
];

/** Icon mục: hai bản chồng nhau, mục đang mở hiện bản sáng (đổi bằng CSS, không tải lại ảnh). */
function NavIcon({ art }: { art: NavArt }) {
  return (
    <span aria-hidden className="ui-tab-bar__icon" data-art={art}>
      {/* eslint-disable-next-line @next/next/no-img-element -- icon tĩnh nhỏ */}
      <img src={`/art/ui/nav/${art}.webp`} alt="" draggable={false} decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element -- icon tĩnh nhỏ */}
      <img src={`/art/ui/nav/${art}-on.webp`} alt="" draggable={false} decoding="async" data-on />
    </span>
  );
}

const MORE: readonly { scene: Scene; title: string; icon: UtilityIcon }[] = [
  { scene: "LEADERBOARD", title: "Công Trạng", icon: "rank" },
  { scene: "TIERS", title: "Ban Thưởng", icon: "tier" },
  { scene: "COMBOS", title: "Hợp Kích", icon: "link" },
  { scene: "PRACTICE", title: "Thao Luyện", icon: "swords" },
];

const ITEM = "ui-tab-bar__item";

/** Cuộn xuống quá ngưỡng này (px) mới ẩn, để rung tay không làm thanh chớp. */
const HIDE_DELTA = 8;

/**
 * Ẩn khi cuộn xuống, hiện ngay khi cuộn lên một chút, luôn hiện khi ở đầu trang hoặc chạm đáy trang
 * (cuối trang không còn gì để cuộn tiếp, nếu ẩn thì không có cách gọi lại).
 */
function useHideOnScroll(): boolean {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (y <= 48 || atEnd) setHidden(false);
      else if (y - last > HIDE_DELTA) setHidden(true);
      else if (last - y > 2) setHidden(false);
      else return;
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return hidden;
}

export default function MobileTabBar({ scene }: { scene: Scene }) {
  const [more, setMore] = useState(false);
  const hidden = useHideOnScroll();
  if (!TAB_BAR_SCENES.has(scene)) return null;
  const inMore = MORE.some((m) => m.scene === scene);
  return (
    <>
      {/* Giữ chỗ để nội dung cuối trang không nằm dưới thanh. */}
      <div aria-hidden className="h-[calc(4.75rem+env(safe-area-inset-bottom))] sm:hidden" />
      <nav aria-label="Điều hướng chính" data-hidden={hidden && !more ? "" : undefined} className="ui-tab-bar fixed inset-x-0 bottom-0 z-40 flex pb-[env(safe-area-inset-bottom)] sm:hidden">
        <FrameCorner className="ui-frame-corner pointer-events-none absolute left-1 top-1 z-[1] size-5" />
        <FrameCorner className="ui-frame-corner pointer-events-none absolute right-1 top-1 z-[1] size-5 rotate-90" />
        {TABS.map((t) => (
          <SceneLink key={t.scene} scene={t.scene} aria-current={scene === t.scene ? "page" : undefined} className={ITEM}>
            <NavIcon art={t.art} />
            <span>{t.title}</span>
          </SceneLink>
        ))}
        <button type="button" aria-haspopup="dialog" aria-current={inMore ? "page" : undefined} onClick={() => setMore(true)} className={ITEM}>
          <NavIcon art="more" />
          <span>Thêm</span>
        </button>
      </nav>
      <BottomSheet open={more} onClose={() => setMore(false)} title="Quân vụ">
        <ul className="grid grid-cols-2 gap-2" onClickCapture={() => setMore(false)}>
          {MORE.map((m) => (
            <li key={m.scene}>
              <SceneLink scene={m.scene} aria-current={scene === m.scene ? "page" : undefined}
                className="ui-frame-inset flex min-h-12 items-center gap-2 px-3 font-serif font-semibold">
                <UtilityGlyph kind={m.icon} />
                {m.title}
              </SceneLink>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </>
  );
}
