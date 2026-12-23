"use client";

// Doanh Trại (phân cảnh PROFILE, đường dẫn /game/profile giữ nguyên): Tướng sĩ (danh sách + chi tiết + trang bị),
// Đội hình, Kho đồ; Cửa hàng là lối vào riêng sang phân cảnh SHOP. Chỉ hiển thị và gửi thao tác hồ sơ qua
// `onAction`; luật nằm ở @/core, server kiểm tra lại. Trạng thái tìm/lọc/sắp xếp/cuộn sống ở đây nên đổi tab
// hay mở chi tiết trên điện thoại rồi quay lại vẫn giữ nguyên.

import { MODE_CONTENT_WIDTH, OrnateFrame, StickyTabBar } from "@/components/game-ui";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { BackpackIcon, FlagIcon, UsersIcon } from "@/components/ui";
import {
  MAIN_ID,
  type GearSlot,
  type Profile,
  type ProfileAction,
} from "@/core";
import { SceneLink } from "../SceneContext";
import Armory from "./Armory";
import GearPicker from "./GearPicker";
import { CoinGlyph, ShopGlyph } from "./glyphs";
import HeroDetail from "./HeroDetail";
import HeroList from "./HeroList";
import {
  NO_FILTER,
  rosterOf,
  visibleRoster,
  type RosterEntry,
  type RosterFilter,
  type RosterSort,
} from "./roster";
import TeamTab from "./TeamTab";

type Tab = "heroes" | "team" | "armory";
const TABS: readonly { id: Tab; name: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: "heroes", name: "Tướng quân", icon: UsersIcon },
  { id: "team", name: "Đội hình", icon: FlagIcon },
  { id: "armory", name: "Kho đồ", icon: BackpackIcon },
];

const MOBILE = "(max-width: 1023.98px)";

export default function Barracks({
  profile,
  busy,
  message,
  onAction,
  roster: rosterOverride,
}: {
  profile: Profile;
  busy: boolean;
  message: string | null;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Chỉ trang xem thử: danh sách dựng sẵn (nhân bản để thử 100 tướng). Màn thật dựng từ hồ sơ. */
  roster?: readonly RosterEntry[];
}) {
  const [tab, setTab] = useState<Tab>("heroes");
  const [filter, setFilter] = useState<RosterFilter>(NO_FILTER);
  const [sort, setSort] = useState<RosterSort>("team");
  const roster = useMemo(
    () => rosterOverride ?? rosterOf(profile),
    [rosterOverride, profile],
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(
    roster[0]?.key ?? null,
  );
  const [mobileDetail, setMobileDetail] = useState(false);
  const [openSlot, setOpenSlot] = useState<GearSlot | null>(null);
  const listScroll = useRef<HTMLDivElement>(null);
  const savedY = useRef(0);
  const detailTop = useRef<HTMLDivElement>(null);

  const shown = useMemo(
    () => visibleRoster(roster, filter, sort),
    [roster, filter, sort],
  );
  // Nhân vật đang xem giữ nguyên dù bộ lọc ẩn họ; chỉ khi không còn trong hồ sơ mới lùi về mục đầu.
  const selected =
    roster.find((e) => e.key === selectedKey) ?? roster[0] ?? null;

  const restore = useRef(false);
  useEffect(() => {
    if (!mobileDetail) return;
    detailTop.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [mobileDetail]);
  // Quay lại danh sách trên điện thoại: khôi phục chỗ cuộn ngay sau khi danh sách hiện lại, rồi đặt tiêu điểm vào thẻ.
  useLayoutEffect(() => {
    if (mobileDetail || !restore.current) return;
    restore.current = false;
    window.scrollTo({ top: savedY.current, behavior: "instant" });
    listScroll.current
      ?.querySelector<HTMLButtonElement>(
        `button[data-key="${CSS.escape(selectedKey ?? "")}"]`,
      )
      ?.focus({ preventScroll: true });
  }, [mobileDetail, selectedKey]);

  const select = (e: RosterEntry) => {
    setSelectedKey(e.key);
    setOpenSlot(null);
    if (window.matchMedia(MOBILE).matches) {
      savedY.current = window.scrollY;
      setMobileDetail(true);
    }
  };
  const back = () => {
    restore.current = true;
    setMobileDetail(false);
  };
  const view = (id: string) => {
    const e = roster.find((x) => x.id === id);
    if (e) setSelectedKey(e.key);
    setTab("heroes");
    setMobileDetail(window.matchMedia(MOBILE).matches);
  };

  return (
    <main className="barracks ui-mode-screen ui-mode-fit ui-mode-fit-scroll">
      <div
        className={`mx-auto flex w-full flex-col gap-3 ${MODE_CONTENT_WIDTH}`}
      >
        {/* Một khung chung cho cả thanh tab và nội dung (như Cửa hàng, Nhiệm vụ); các khung con là ô lõm. */}
        {/* Vừa một màn hình (12/12/2026, theo mẫu Cửa Hàng): từ 1280px khung cao bằng cửa sổ, nội dung thẻ tự chia chỗ; dưới 1280px thanh thẻ dính đỉnh. */}
        <OrnateFrame level="raised" className="flex flex-col gap-3 p-4 sm:p-6 xl:h-[var(--mode-fit-h)] xl:min-h-0">
          <StickyTabBar active={tab} className="flex flex-wrap items-center gap-2">
            <div
              className="flex min-w-0 flex-[1_1_22rem] gap-1.5 max-sm:basis-0 max-sm:gap-1 sm:max-w-[34rem] md:grid md:grid-cols-3"
              role="tablist"
              aria-label="Mục Doanh Trại"
            >
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`barracks-tab-${t.id}`}
                  aria-selected={tab === t.id}
                  aria-controls="barracks-panel"
                  onClick={() => setTab(t.id)}
                  title={t.name}
                  className={`barracks-tab flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2 max-sm:min-w-0 max-sm:gap-1 max-sm:px-0 max-sm:aria-selected:flex-none max-sm:aria-selected:px-1.5 font-serif text-[15px] font-bold sm:text-[17px] md:max-lg:gap-1.5 md:max-lg:px-1 md:max-lg:text-[15px] ${tab === t.id ? "is-on" : ""}`}
                >
                  <t.icon className="size-5" />
                  <span className="ui-icon-label">{t.name}</span>
                </button>
              ))}
            </div>
            <div className="flex w-auto flex-wrap items-center justify-between gap-1.5 sm:gap-2 sm:ml-auto sm:w-auto sm:justify-end">
              {/* Trình danh nằm trong menu avatar trên header (Shan 16/12/2026), không lặp ở đây. */}
              {/* Số vàng ẩn dưới 1024px vì header chung đã hiện, nhường chỗ cho tên ba thẻ; từ lg Cửa hàng và số vàng đi liền nhau. */}
              <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                <SceneLink
                  scene="COMBOS"
                  className="barracks-btn flex min-h-11 items-center gap-1 rounded-lg px-2 font-serif text-[15px] font-semibold sm:gap-2 sm:px-3"
                >
                  Hợp Kích
                </SceneLink>
                {/* Điện thoại: Cửa Hàng đã có trên thanh điều hướng dưới, bỏ để thẻ và Hợp Kích chung một hàng. */}
                <SceneLink
                  scene="SHOP"
                  className="barracks-btn max-sm:hidden! flex min-h-11 items-center gap-1 rounded-lg px-2 font-serif text-[15px] font-semibold sm:gap-2 sm:px-3"
                >
                  <ShopGlyph className="size-5" /> Cửa Hàng
                </SceneLink>
                <span
                  className="barracks-pill is-gold max-lg:hidden! min-h-11 px-2! text-base sm:px-3!"
                  aria-label={`Vàng: ${profile.gold}`}
                >
                  <CoinGlyph className="size-5" />
                  <span className="font-semibold tabular-nums">
                    {profile.gold.toLocaleString("vi-VN")}
                  </span>
                </span>
              </div>
            </div>
          </StickyTabBar>

          {message && (
            <p
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger-surface/60 px-3 py-2 text-[15px] text-danger"
            >
              {message}
            </p>
          )}

          <div
            id="barracks-panel"
            role="tabpanel"
            data-slot="mode-fit-body"
            className="ui-tab-body"
            aria-labelledby={`barracks-tab-${tab}`}
          >
            {tab === "heroes" && (
              <div className="grid gap-3 lg:h-[max(32rem,calc(100dvh-14rem))] xl:h-auto xl:min-h-[24rem] xl:flex-1 lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)] xl:grid-cols-[minmax(0,30fr)_minmax(0,70fr)]">
                <section
                  aria-label="Danh sách tướng quân"
                  className={`barracks-panel min-h-0 flex-col rounded-lg p-3 lg:flex ${mobileDetail ? "hidden" : "flex"}`}
                >
                  <HeroList
                    entries={roster}
                    shown={shown}
                    filter={filter}
                    onFilter={setFilter}
                    sort={sort}
                    onSort={setSort}
                    selectedKey={selected?.key ?? null}
                    onSelect={select}
                    scrollRef={listScroll}
                  />
                </section>
                <section
                  ref={detailTop}
                  aria-label="Chi tiết tướng quân"
                  className={`barracks-panel barracks-scroll min-h-0 scroll-mt-[calc(var(--game-header-h)+var(--sticky-tabs-h,4rem)+0.5rem)] rounded-lg p-3 sm:p-4 lg:block lg:overflow-y-auto xl:flex xl:flex-col xl:overflow-hidden ${mobileDetail ? "block" : "hidden"}`}
                >
                  {selected ? (
                    <HeroDetail
                      profile={profile}
                      id={selected.id}
                      busy={busy}
                      onAction={onAction}
                      openSlot={openSlot}
                      onOpenSlot={setOpenSlot}
                      onBack={back}
                      heroOpener={(hid) => {
                        const e = roster.find((x) => x.id === hid);
                        return e ? () => { setSelectedKey(e.key); setOpenSlot(null); } : null;
                      }}
                    />
                  ) : (
                    <p className="py-16 text-center text-[var(--on-wood-soft)]">
                      Chưa có tướng quân để xem.
                    </p>
                  )}
                </section>
              </div>
            )}

            {tab === "team" && (
              <TeamTab
                profile={profile}
                roster={roster.filter((e) => e.key === e.id)}
                busy={busy}
                onAction={onAction}
                onView={view}
              />
            )}

            {tab === "armory" && (
              <Armory
                profile={profile}
                busy={busy}
                onAction={onAction}
                focusCharacter={selected?.id ?? MAIN_ID}
              />
            )}
          </div>
        </OrnateFrame>
      </div>

      {openSlot && selected && tab === "heroes" && (
        <GearPicker
          key={`${selected.id}-${openSlot}`}
          profile={profile}
          id={selected.id}
          slot={openSlot}
          busy={busy}
          onAction={onAction}
          onClose={() => setOpenSlot(null)}
        />
      )}
    </main>
  );
}
