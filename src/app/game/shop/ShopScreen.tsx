"use client";

// Cửa Hàng: một chỗ mua tướng (nhân vật kèm), trang bị và vật phẩm (lương) bằng vàng. Không có luật mới ở đây:
// mọi giao dịch là thao tác hồ sơ (buyCompanion, buyGear, buyFood) do @/core áp dụng và server kiểm tra lại;
// màn này chỉ hiển thị và gửi thao tác, dùng lại ShopPanel của hồ sơ; trang bị ở GearStore, vật phẩm ở ItemsStore.
// Bố cục (Shan 18/11/2026): banner bến buôn kèm tài sản đang có, cột quầy hàng bên trái (hàng ngang trên điện thoại),
// nội dung quầy bên phải.

import { useState, type KeyboardEvent } from "react";
import { BAG_LIMIT, CAMPAIGN_FOOD_MAX, GEAR_SETS } from "@/core";
import { ModeBanner, ModeScreen, OrnateFrame, StickyTabBar } from "@/components/game-ui";
import { Alert } from "@/components/ui";
import { cn } from "@/lib/cn";
import ShopPanel from "../battle/ShopPanel";
import GearStore from "./GearStore";
import ItemsStore from "./ItemsStore";
import { useProfile } from "../profile/useProfile";
import { useScene } from "../SceneContext";
import { SceneSkeleton } from "../SceneSkeleton";

type Tab = "heroes" | "gear" | "items";

export default function ShopScreen() {
  const { profile, setProfile, loadError, busy, message, act } = useProfile();
  // `?stall=items`: mở thẳng một quầy (Tầm Tướng Ký hết túi nguyên tố dẫn sang quầy Vật phẩm, Shan 17/12/2026).
  const stall = useScene().params.get("stall");
  const [tab, setTab] = useState<Tab>(stall === "gear" || stall === "items" ? stall : "heroes");

  if (!profile)
    return (
      <ModeScreen label="Cửa Hàng" card fit="scroll">
        <h1 className="sr-only">Cửa Hàng</h1>
        {loadError ? <p role="alert" className="py-24 text-center text-on-wood-soft">Chưa mở được hồ sơ. Xin tải lại trang.</p> : <SceneSkeleton scene="SHOP" label="Đang mở Cửa Hàng…" />}
      </ModeScreen>
    );

  // Icon quầy Shan vẽ (12/12/2026), nền trong, 128px ở public/art/ui/shop/.
  const stallIcon = (name: Tab) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/art/ui/shop/${name}.webp`} alt="" className="size-full object-contain drop-shadow-[0_2px_3px_rgb(0_0_0/0.5)]" loading="lazy" decoding="async" />
  );
  const stalls: readonly { value: Tab; label: string; note: string; icon: React.ReactNode }[] = [
    { value: "heroes", label: "Tướng", note: "Tuyển tướng quân về trại", icon: stallIcon("heroes") },
    { value: "gear", label: "Trang bị", note: `${GEAR_SETS.length} bộ, chín ô trang bị`, icon: stallIcon("gear") },
    { value: "items", label: "Vật phẩm", note: "Lương, Đá Cường Hóa, sách, gói nguyên tố", icon: stallIcon("items") },
  ];

  // Mũi tên đổi quầy như một nhóm thẻ (lên/xuống trên máy tính, trái/phải trên điện thoại).
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const at = stalls.findIndex((s) => s.value === tab);
    const next = stalls[(at + step + stalls.length) % stalls.length]!.value;
    setTab(next);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-stall="${next}"]`)?.focus();
  };

  return (
    // Vừa một màn hình (Shan chốt 12/12/2026, Cửa Hàng làm mẫu cho màn phụ): từ 1280px khung cao bằng cửa sổ, banner
    // thành dòng gọn, cột quầy đứng yên và nội dung quầy tự cuộn trong khung; dưới 1280px thanh quầy dính đỉnh.
    <ModeScreen label="Cửa Hàng" card fit="scroll">
      <ModeBanner
        fit
        title="Cửa Hàng"
        kicker="Bến buôn quân doanh"
        description="Tuyển tướng, sắm trang bị, tích lương trước khi xuất quân. Món mua về vào kho đồ, mặc và ghép ở Doanh Trại."
        art="/art/formation/maps/benThuyen.webp"
        artPosition="50% 60%"
        stats={[
          { label: "Vàng", value: profile.gold.toLocaleString("vi-VN") },
          { label: "Kho đồ", value: `${profile.bag.length}/${BAG_LIMIT}` },
          { label: "Lương", value: `${profile.campaign.supply}/${CAMPAIGN_FOOD_MAX}` },
        ]}
      />
      {message && <Alert className="p-3 text-sm">{message}</Alert>}
      <div className="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)] xl:min-h-0 xl:flex-1 xl:grid-rows-[minmax(0,1fr)]">
        {/* Hai cột có card bọc (Shan 12/12/2026): cột quầy và cột hàng, mỗi cột một khung góc hoa văn. */}
        <StickyTabBar active={tab} className="lg:self-start xl:min-h-0 xl:self-stretch">
        <OrnateFrame as="div" className="p-3.5 xl:h-full">
        <div role="tablist" aria-label="Quầy hàng" aria-orientation="vertical" onKeyDown={onKey} className="grid grid-cols-3 gap-2 lg:flex lg:flex-col">
          {stalls.map((s) => {
            const on = s.value === tab;
            return (
              <button
                key={s.value}
                type="button"
                role="tab"
                data-stall={s.value}
                aria-selected={on}
                aria-controls="shop-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setTab(s.value)}
                className={cn(
                  "flex min-h-14 min-w-0 items-center gap-2 rounded-lg border px-2 py-2 text-left transition-colors max-sm:flex-col max-sm:justify-center max-sm:text-center sm:gap-3 sm:px-3",
                  on ? "border-frame-gold bg-frame-gold/15" : "border-frame-line-soft bg-wood-inset hover:border-frame-gold/60",
                )}
              >
                <span aria-hidden className="grid size-10 shrink-0 place-items-center sm:size-12">{s.icon}</span>
                <span className="ui-icon-label min-w-0">
                  <span className={cn("block font-serif font-bold whitespace-nowrap", on ? "text-title-on-wood" : "text-on-wood")}>{s.label}</span>
                  <span className="block truncate text-caption text-on-wood-soft max-lg:hidden">{s.note}</span>
                </span>
              </button>
            );
          })}
        </div>
        </OrnateFrame>
        </StickyTabBar>
        <OrnateFrame as="div" className="flex min-w-0 flex-col xl:min-h-0">
        <div id="shop-panel" role="tabpanel" aria-label={stalls.find((s) => s.value === tab)!.label} className="ui-tab-body ui-scroll-fade ui-scroll-col min-w-0 xl:flex xl:min-h-0 xl:flex-1 xl:flex-col xl:overflow-y-auto xl:overscroll-contain">
          {tab === "heroes" && <ShopPanel sellOnly profile={profile} locked={busy} onAction={act} />}
          {tab === "gear" && <GearStore profile={profile} disabled={busy} onBuy={(a) => void act(a)} />}
          {tab === "items" && <ItemsStore profile={profile} busy={busy} onAction={(a) => void act(a)} onGold={(gold) => setProfile((p) => (p ? { ...p, gold } : p))} />}
        </div>
        </OrnateFrame>
      </div>
    </ModeScreen>
  );
}
