"use client";

// Doanh Trại (phân cảnh PROFILE, đường dẫn /game/profile giữ nguyên): Tướng sĩ (danh sách + chi tiết + trang bị),
// Đội hình, Kho đồ; Cửa hàng là lối vào riêng sang phân cảnh SHOP. Chỉ hiển thị và gửi thao tác hồ sơ qua
// `onAction`; luật nằm ở @/core, server kiểm tra lại. Trạng thái tìm/lọc/sắp xếp/cuộn sống ở đây nên đổi tab
// hay mở chi tiết trên điện thoại rồi quay lại vẫn giữ nguyên.

import { FrameDialog, MODE_CONTENT_WIDTH, OrnateFrame, StickyTabBar } from "@/components/game-ui";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { BackpackIcon, FlagIcon, UsersIcon } from "@/components/ui";
import { useMediaQuery } from "@/lib/useMediaQuery";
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
/**
 * Máy tính bảng nằm ngang (Shan 24/12/2026: cột danh sách ít tướng nhiều trang, tranh nhỏ, tab Kỹ năng chật): bỏ cột danh
 * sách, chi tiết chiếm cả bề ngang; đổi tướng bằng mũi tên hoặc bảng chọn lớn.
 */
const PICK_IN_DIALOG = "(min-width: 1024px) and (max-width: 1279.98px), (min-width: 1024px) and (pointer: coarse)";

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
  const pickInDialog = useMediaQuery(PICK_IN_DIALOG);
  const [picking, setPicking] = useState(false);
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
  // Mũi tên cạnh tên tướng đi theo đúng thứ tự đang lọc và sắp xếp, hết danh sách thì vòng lại.
  const step = (by: 1 | -1) => {
    const list = shown.length > 0 ? shown : roster;
    const at = list.findIndex((e) => e.key === selected?.key);
    const next = list[(at + by + list.length) % list.length];
    if (next) select(next);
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

  const list = (
    <HeroList
      entries={roster}
      shown={shown}
      filter={filter}
      onFilter={setFilter}
      sort={sort}
      onSort={setSort}
      selectedKey={selected?.key ?? null}
      onSelect={(e) => {
        select(e);
        setPicking(false);
      }}
      scrollRef={listScroll}
    />
  );

  return (
    <main className="barracks ui-mode-screen ui-mode-fit ui-mode-fit-scroll">
      <div
        className={`mx-auto flex w-full flex-col gap-3 ${MODE_CONTENT_WIDTH}`}
      >
        {/* Một khung chung cho cả thanh tab và nội dung (như Cửa hàng, Nhiệm vụ); các khung con là ô lõm. */}
        {/* Vừa một màn hình (12/12/2026, theo mẫu Cửa Hàng): từ 1280px khung cao bằng cửa sổ, nội dung thẻ tự chia chỗ; dưới 1280px thanh thẻ dính đỉnh. */}
        <OrnateFrame level="raised" className="flex flex-col gap-3 p-4 sm:p-6 xl:h-[var(--mode-fit-h)] xl:min-h-0">
          <StickyTabBar active={tab} className={`flex flex-wrap items-center gap-2 ${tab === "heroes" && mobileDetail ? "max-lg:hidden" : ""}`}>
            <div
              className="ui-tabs-named flex min-w-0 flex-[1_1_22rem] gap-1.5 max-sm:basis-full sm:max-w-[34rem] md:grid md:grid-cols-3"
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
                  className={`barracks-tab flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2 max-sm:min-w-0 max-sm:gap-1.5 max-sm:px-0 font-serif text-[15px] font-bold sm:text-[17px] md:max-lg:gap-1.5 md:max-lg:px-1 md:max-lg:text-[15px] ${tab === t.id ? "is-on" : ""}`}
                >
                  <t.icon className="size-5" />
                  <span className="ui-icon-label">{t.name}</span>
                </button>
              ))}
            </div>
            {/* Điện thoại: Hợp Kích, Cửa Hàng đã có trên thanh điều hướng dưới, ẩn để ba thẻ chia đều cả hàng (Shan 23/12/2026). */}
            <div className="flex w-auto flex-wrap items-center justify-between gap-1.5 max-sm:hidden sm:gap-2 sm:ml-auto sm:w-auto sm:justify-end">
              {/* Trình danh nằm trong menu avatar trên header (Shan 16/12/2026), không lặp ở đây. */}
              {/* Số vàng ẩn dưới 1024px vì header chung đã hiện, nhường chỗ cho tên ba thẻ; từ lg Cửa hàng và số vàng đi liền nhau. */}
              <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                <SceneLink
                  scene="COMBOS"
                  className="barracks-btn flex min-h-11 items-center gap-1 rounded-lg px-2 font-serif text-[15px] font-semibold sm:gap-2 sm:px-3"
                >
                  Hợp Kích
                </SceneLink>
                <SceneLink
                  scene="SHOP"
                  className="barracks-btn flex min-h-11 items-center gap-1 rounded-lg px-2 font-serif text-[15px] font-semibold sm:gap-2 sm:px-3"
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
              <div className={`grid gap-3 lg:h-[max(32rem,calc(100dvh-14rem))] xl:h-auto xl:min-h-[24rem] xl:flex-1 ${pickInDialog ? "" : "lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)] xl:grid-cols-[minmax(0,30fr)_minmax(0,70fr)]"}`}>
                {pickInDialog ? (
                  <FrameDialog open={picking} tall title="Chọn tướng quân" onClose={() => setPicking(false)}>
                    {list}
                  </FrameDialog>
                ) : (
                <section
                  aria-label="Danh sách tướng quân"
                  className={`barracks-panel min-h-0 flex-col rounded-lg p-3 lg:flex ${mobileDetail ? "hidden" : "flex"}`}
                >
                  {list}
                </section>
                )}
                <section
                  ref={detailTop}
                  aria-label="Chi tiết tướng quân"
                  className={`barracks-panel barracks-scroll min-h-0 scroll-mt-[calc(var(--game-header-h)+var(--sticky-tabs-h,4rem)+0.5rem)] rounded-lg p-3 sm:p-4 lg:block lg:overflow-y-auto xl:flex xl:flex-col xl:overflow-hidden max-lg:border-0! max-lg:bg-transparent! max-lg:p-0! ${mobileDetail ? "block" : "hidden"}`}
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
                      onPick={pickInDialog ? () => setPicking(true) : undefined}
                      onStep={pickInDialog ? step : undefined}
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
