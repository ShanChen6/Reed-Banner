"use client";

import { Button, ChoiceChip } from "@/components/ui";
import { PageControls, useFitPageSize, usePagedItems } from "@/components/ui/Pagination";
import { DESKTOP_FIT_QUERY, useMediaQuery } from "@/lib/useMediaQuery";
import { cn } from "@/lib/cn";

// Cửa hàng nhân vật kèm và chọn đội 3vs3 của Chơi thử và Chơi online. Luật nằm trong @/core (applyProfileAction);
// ở đây chỉ hiển thị và gửi thao tác, giống ProgressPanel.

import { useState } from "react";
import {
  progressOf,
  ALL_COMPANIONS,
  HERO_COMPANIONS,
  isHero,
  isWarlord,
  ownsCompanion,
  personalSkillOf,
  shopPrice,
  shopUnlocked,
  recruitMilestone,
  storyNodeById,
  warlordUnlockMission,
  WARLORD_COMPANIONS,
  type Element,
  type FighterConfig,
  type Profession,
  type Profile,
  type ProfileAction,
} from "@/core";
import { ElementIcon } from "../art/icons";
import { portraitUrl } from "../art/portrait-data";
import { Portrait } from "../art/portraits";
import { ELEMENT_NAME, PROFESSION_NAME } from "./labels";
import { PROFILE_ERROR } from "./ProgressPanel";
import { SceneLink } from "../SceneContext";
import HeroGrid from "../arena/HeroGrid";
import { ElementDropdown, ProfessionDropdown } from "../art/KindDropdown";

function CompanionCard({
  c,
  profile,
  selected,
  disabled,
  onPick,
  onBuy,
  shopOnly = false,
}: {
  c: FighterConfig;
  profile: Profile;
  selected: boolean;
  disabled: boolean;
  onPick: () => void;
  onBuy: () => void;
  /** Màn Cửa Hàng (Shan 15/12/2026): tướng đã có vẫn hiện nhưng mờ, không bấm được, ghi "Đã sở hữu". */
  shopOnly?: boolean;
}) {
  const owned = ownsCompanion(profile, c.id);
  const price = shopPrice(c.id);
  const ultimate = personalSkillOf(c.id);
  const hero = isHero(c.id);
  const warlord = isWarlord(c.id);
  // Tướng lịch sử chưa mở: không bán, chỉ báo mốc chương Campaign V2. Sứ quân: mở bán sau nhiệm vụ của họ.
  const lockMission = owned
    ? undefined
    : hero
      ? recruitMilestone(c.id)
      : !shopUnlocked(profile, c.id)
        ? warlordUnlockMission(c.id)
        : undefined;
  const lockNode = lockMission && storyNodeById(lockMission);
  return (
    <li
      data-selected={selected || undefined}
      className={cn("ui-hero-card flex min-w-0 items-center gap-2.5 p-2", !owned && "ui-hero-card--unowned", shopOnly && owned && "opacity-50")}
    >
      <Portrait id={c.id} element={c.element} profession={c.profession} className="size-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1 text-sm font-semibold text-on-wood">
          <span className="truncate">{c.name}</span>
          <ElementIcon element={c.element} className="size-3.5 shrink-0" />
        </div>
        <div className="truncate text-caption text-on-wood-soft" title={ultimate ? `${hero || warlord ? "Chiêu riêng" : "Tuyệt chiêu"}: ${ultimate.name}` : undefined}>
          {PROFESSION_NAME[c.profession]}, {ELEMENT_NAME[c.element]}
          {ultimate && <>, {ultimate.name}</>}
          {hero && <>, tướng lịch sử</>}
          {warlord && <>, sứ quân</>}
        </div>
      </div>
      {owned && shopOnly ? (
        <span className="shrink-0 rounded-full border border-frame-line-soft bg-black/40 px-2 py-0.5 text-caption text-on-wood-soft">Đã sở hữu</span>
      ) : owned ? (
        <ChoiceChip selected={selected} disabled={disabled} onClick={onPick} className="shrink-0 px-2.5 text-caption">
          {selected ? "Ra trận" : "Chọn"}
        </ChoiceChip>
      ) : lockNode ? (
        <span className="min-w-0 max-w-[45%] text-right text-caption leading-snug text-on-wood-soft">
          {hero ? "Gia nhập sau" : "Mở bán sau"} {lockNode.id} “{lockNode.title}”
        </span>
      ) : (
        <Button variant="primary"
          type="button"
          disabled={disabled || price === undefined || profile.gold < price}
          onClick={onBuy}
          className="min-h-8 pointer-coarse:min-h-11 shrink-0 px-2.5 text-caption tabular-nums"
          title={price !== undefined && profile.gold < price ? `Cần ${price} vàng` : undefined}
        >
          Mua {price}
        </Button>
      )}
    </li>
  );
}

/** Số thẻ mỗi trang của danh sách bán: 4 hàng ở màn rộng (3 cột), tránh phải cuộn dài. */
export const SHOP_PAGE_SIZE = 12;

type ShopGroup = "all" | "regular" | "warlord" | "hero";
const GROUP_NAME: Record<ShopGroup, string> = { all: "Tất cả", regular: "Tướng thường", warlord: "Sứ quân", hero: "Tướng lịch sử" };

const cardImages = (card: React.ReactElement<{ c: FighterConfig }>) => [portraitUrl(card.props.c.id) ?? []].flat();

/** Lưới thẻ có phân trang. */
function PagedGrid({ items, label, className, fit = false }: { items: readonly React.ReactElement<{ c: FighterConfig }>[]; label: string; className?: string; fit?: boolean }) {
  // Cửa Hàng từ 1280px: số thẻ mỗi trang theo chiều cao khung, nút trang luôn ở đáy (Shan chốt 12/12/2026).
  const fitting = useMediaQuery(DESKTOP_FIT_QUERY) && fit;
  const { areaRef, pageSize } = useFitPageSize(fitting, SHOP_PAGE_SIZE);
  const paged = usePagedItems(items, pageSize, 0, cardImages);
  return (
    <>
      <div ref={fit ? areaRef : undefined} className={cn("contents", fit && "xl:block xl:min-h-0 xl:flex-1 xl:overflow-hidden")}>
        <ul {...paged.listProps} style={fitting ? undefined : paged.listProps.style} className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 tab-land:grid-cols-2 landscape-short:grid-cols-2", className)}>{paged.pageItems}</ul>
      </div>
      <PageControls paged={paged} always={fitting} label={`Phân trang ${label}`} className="mt-2" />
    </>
  );
}

/**
 * `locked` khi đang đánh: chỉ xem. Chọn đội: bấm một nhân vật chưa ra trận thì người đó thay người được
 * chọn sớm nhất. `onAction` trả về mã lỗi, hoặc null khi thành công.
 */
export default function ShopPanel({
  profile,
  locked,
  onAction,
  compact,
  sellOnly,
}: {
  profile: Profile;
  locked: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Chỉ chọn đội, lấp đầy hộp Đổi phó tướng ở sảnh Giao Tranh: ẩn phần bán tướng (lối sang Cửa Hàng ở đáy hộp). */
  compact?: boolean;
  /** Chỉ bán tướng (màn Cửa Hàng): ẩn khối chọn đội, việc chọn đội ở Doanh Trại và sảnh Giao Tranh. */
  sellOnly?: boolean;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [profFilter, setProfFilter] = useState<Profession | "all">("all");
  const [elemFilter, setElemFilter] = useState<Element | "all">("all");
  const [shownGroup, setShownGroup] = useState<ShopGroup>("all");
  const shown = (c: FighterConfig) =>
    (profFilter === "all" || c.profession === profFilter) && (elemFilter === "all" || c.element === elemFilter);

  const commit = (a: ProfileAction) => {
    setBusy(true);
    void onAction(a).then((error) => {
      setBusy(false);
      setMessage(error ? (PROFILE_ERROR[error as keyof typeof PROFILE_ERROR] ?? error) : null);
    });
  };
  // Chọn đội phản hồi ngay: tô đội mới trước, máy chủ từ chối thì trả lại. Không khóa mờ cả lưới trong lúc chờ và giữ
  // nguyên thứ tự thẻ từ lúc mở, nếu không mỗi lần chọn cả lưới chớp mờ rồi xếp lại chỗ (Shan 23/12/2026).
  const [pending, setPending] = useState<readonly string[] | null>(null);
  const team = pending ?? profile.team;
  const pick = (id: string) => {
    if (busy || team.includes(id)) return;
    const next = [team[1]!, id];
    setPending(next);
    setBusy(true);
    void onAction({ type: "chooseTeam", companions: next }).then((error) => {
      setBusy(false);
      setPending(null);
      setMessage(error ? (PROFILE_ERROR[error as keyof typeof PROFILE_ERROR] ?? error) : null);
    });
  };
  const [firstTeam] = useState(profile.team);

  const owned = ALL_COMPANIONS.filter((c) => ownsCompanion(profile, c.id));
  // Cửa Hàng (sellOnly) hiện cả tướng đã có, đứng sau tướng còn tuyển được; sảnh Giao Tranh chỉ hiện tướng chưa có.
  const listed = (c: FighterConfig) => (sellOnly || !ownsCompanion(profile, c.id)) && shown(c);
  const ownedLast = (list: FighterConfig[]) =>
    sellOnly ? [...list].sort((a, b) => Number(ownsCompanion(profile, a.id)) - Number(ownsCompanion(profile, b.id))) : list;
  const forSale = ownedLast(ALL_COMPANIONS.filter((c) => shopPrice(c.id) !== undefined && !isWarlord(c.id) && listed(c)));
  const warlordsLeft = ownedLast(WARLORD_COMPANIONS.map((w) => w.fighter).filter(listed));
  const heroesLeft = ownedLast(HERO_COMPANIONS.filter(listed));
  const groups: { id: ShopGroup; title: string; label: string; note?: string; items: FighterConfig[] }[] = [
    ...(sellOnly ? [{ id: "all" as const, title: "Mọi tướng", label: "mọi tướng", items: ownedLast([...forSale, ...warlordsLeft, ...heroesLeft]) }] : []),
    { id: "regular", title: "Cửa hàng tướng thường", label: "tướng thường", items: forSale },
    {
      id: "warlord",
      title: "Sứ quân (mở bán khi đánh bại ở Bình Loạn)",
      label: "sứ quân",
      note: "Mở bán khi đánh bại ở Bình Loạn. Khi tuyển về, sứ quân dùng 3 chiêu nghề + 2 chiêu hệ + chiêu riêng ô 4 mở cấp 10. Khi làm đối thủ ở Bình Loạn, họ giữ bộ hệ của màn và luôn có chiêu riêng; bộ chiêu có thể khác.",
      items: warlordsLeft,
    },
    { id: "hero", title: "Tướng lịch sử (gia nhập qua Bình Loạn)", label: "tướng lịch sử", note: sellOnly ? "Không bán: gia nhập đội khi qua mốc Bình Loạn." : undefined, items: heroesLeft },
  ];
  const card = (c: FighterConfig) => (
    <CompanionCard
      key={c.id}
      c={c}
      profile={profile}
      selected={team.includes(c.id)}
      disabled={locked || busy}
      onPick={() => pick(c.id)}
      onBuy={() => commit({ type: "buyCompanion", character: c.id })}
      shopOnly={sellOnly}
    />
  );

  return (
    <section aria-label={sellOnly ? "Tuyển tướng" : "Đội hình và cửa hàng"} className={cn("text-caption text-on-wood", sellOnly && "xl:flex xl:min-h-0 xl:flex-1 xl:flex-col", compact && "flex flex-1 flex-col")}>
      {sellOnly ? (
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-caption text-on-wood-soft">
            Đã có {owned.length} tướng kèm. Chọn đội ra trận ở{" "}
            <SceneLink scene="PROFILE" className="ui-link text-frame-gold underline underline-offset-2">Doanh Trại</SceneLink>.
          </p>
          {message && <span role="alert" className="text-danger">{message}</span>}
        </div>
      ) : (<>
      {!compact && <h2 className="ui-title-on-wood mb-2 text-base">Đội hình 3vs3</h2>}
      {locked && <p className="mb-2 text-on-wood-soft">Đang trong trận: đổi đội và chiêu mộ tướng quân sau khi trận kết thúc.</p>}
      {/* Chọn đội: lưới chung có tìm tên, lọc hệ, nghề và phân trang; người đang ra trận đứng đầu. */}
      <HeroGrid
        label="Chọn tướng ra trận"
        items={[...owned]
          .sort((x, y) => Number(firstTeam.includes(y.id)) - Number(firstTeam.includes(x.id)))
          .map((c) => ({ id: c.id, name: c.name, element: c.element, profession: c.profession, level: progressOf(profile, c.id).level }))}
        selected={null}
        isSelected={(id) => team.includes(id)}
        onSelect={(id) => pick(id)}
        disabled={locked}
        pageSize={15}
        fit={compact ? "always" : false}
        note={message && <span role="alert" className="ml-2 text-danger">{message}</span>}
        badge={(id) => (team.includes(id) ? <span className="text-jade">Ra trận</span> : null)}
      />
      </>)}
      {!compact && (<>
      <div className={cn("mt-3 flex flex-wrap items-center gap-2", sellOnly && "ui-filter-sticky")}>
        {sellOnly && (
          <div role="group" aria-label="Nhóm tướng" className="flex flex-wrap gap-2 max-sm:fade-x max-sm:w-full max-sm:flex-nowrap max-sm:overflow-x-auto sm:mr-auto">
            {groups.map((g) => (
              <ChoiceChip key={g.id} selected={shownGroup === g.id} onClick={() => setShownGroup(g.id)} className="shrink-0 whitespace-nowrap text-sm">
                {GROUP_NAME[g.id]} <span className="tabular-nums opacity-70">({g.items.length})</span>
              </ChoiceChip>
            ))}
          </div>
        )}
        {/* Máy tính bảng: chữ "Lọc:" luôn đi cùng hai ô chọn, không đứng một mình cuối hàng trên (Shan 23/12/2026). */}
        <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-2">
        <span className="font-semibold text-on-wood-soft">{sellOnly ? "Lọc:" : "Lọc tướng quân chưa có:"}</span>
        <ProfessionDropdown showLabel value={profFilter === "all" ? null : profFilter} onChange={(p) => setProfFilter(p ?? "all")} />
        <ElementDropdown showLabel alignEnd value={elemFilter === "all" ? null : elemFilter} onChange={(e) => setElemFilter(e ?? "all")} />
        </div>
      </div>
      {(sellOnly ? groups.filter((g) => g.id === shownGroup) : groups.filter((g) => g.items.length > 0)).map((g) => (
        <div key={g.id} className={cn(sellOnly && "xl:flex xl:min-h-0 xl:flex-1 xl:flex-col")}>
          {!sellOnly && <h3 className="ui-title-on-wood mt-4 mb-1 text-base">{g.title}</h3>}
          {g.note && <p className={cn("mb-2 text-caption text-on-wood-soft", sellOnly && "mt-3")}>{g.note}</p>}
          {g.items.length > 0 ? (
            <PagedGrid key={`${g.id}-${profFilter}-${elemFilter}`} label={g.label} items={g.items.map(card)} className={sellOnly && !g.note ? "mt-3" : undefined} fit={sellOnly} />
          ) : (
            <p className="mt-4 text-caption text-on-wood-soft">{sellOnly ? "Không có tướng nào theo bộ lọc này." : "Không còn tướng nào để tuyển theo bộ lọc này."}</p>
          )}
        </div>
      ))}
      <p className="mt-3 text-caption text-on-wood-soft">
        Mọi phó tướng có 3 chiêu nghề, 2 chiêu hệ và 1 tuyệt chiêu như Đinh Bộ Lĩnh, nâng theo ô; ô 4 là tuyệt chiêu (tướng thường) hoặc chiêu riêng (tướng lịch sử, sứ quân).{!sellOnly && " Chọn 2 phó tướng ra trận cùng Đinh Bộ Lĩnh."} Tướng quân chiêu mộ về bắt đầu ở cấp 1.
      </p>
      </>)}
    </section>
  );
}
