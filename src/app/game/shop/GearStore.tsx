"use client";

// Quầy Trang bị của Cửa Hàng (Shan 15/12/2026): lưới ô như Kho đồ, hiện hết hàng bày bán (mọi bộ, phẩm, hệ, ô, nghề
// vũ khí); hàng lọc bằng các ô thả xuống; bấm một ô mở hộp chi tiết (chỉ số, đang có, thưởng bộ, nút Mua). Giá, chỉ số
// và luật mua nằm trong @/core (SHOP_GEAR_PRICE, itemStat, buyGear); ở đây chỉ hiển thị.

import { useMemo, useState } from "react";
import {
  BAG_LIMIT,
  ELEMENTS,
  GEAR_SETS,
  GEAR_SLOTS,
  getGearSet,
  itemStat,
  PROFESSIONS,
  SHOP_GEAR_PRICE,
  SLOT_STAT,
  type Element,
  type GearSlot,
  type Profession,
  type Profile,
  type ProfileAction,
  type StatBonus,
  type Tier,
} from "@/core";
import { FrameDialog } from "@/components/game-ui";
import { Button, Select } from "@/components/ui";
import { GearIcon, SetEmblem, gearArtSrc, tierFrameSrc } from "../art/gear";
import { ELEMENT_NAME, gearSetEffectText, PROFESSION_NAME, SLOT_NAME, TIER_CLASS, TIER_COLOR_NAME } from "../battle/labels";
import { SceneLink } from "../SceneContext";
import { ShopCell, ShopGrid } from "./ShopGrid";
import { ElementDropdown, ProfessionDropdown } from "../art/KindDropdown";

const SHOP_TIERS = Object.keys(SHOP_GEAR_PRICE).map(Number) as Tier[];
const STAT_NAME = { atk: "Công", maxHp: "Máu", def: "Thủ" } as const;

const bonusText = (b: StatBonus) =>
  Object.entries(b)
    .map(([stat, v]) => `${STAT_NAME[stat as keyof typeof STAT_NAME]} +${Math.round((v ?? 0) * 100)}%`)
    .join(", ");

/** Một món bày bán: bộ, phẩm, hệ, ô; vũ khí thêm nghề. */
interface Ware {
  readonly key: string;
  readonly set: string;
  readonly tier: Tier;
  readonly element: Element;
  readonly slot: GearSlot;
  readonly profession?: Profession;
}

/** Toàn bộ hàng, xếp theo bộ → phẩm → hệ → ô (vũ khí theo nghề), đúng thứ tự các ô lọc. */
const WARES: readonly Ware[] = GEAR_SETS.flatMap((g) =>
  SHOP_TIERS.flatMap((tier) =>
    ELEMENTS.flatMap((element) =>
      GEAR_SLOTS.flatMap((slot): Ware[] =>
        slot === "vuKhi"
          ? PROFESSIONS.map((profession) => ({ key: `${g.id}.${tier}.${element}.${slot}.${profession}`, set: g.id, tier, element, slot, profession }))
          : [{ key: `${g.id}.${tier}.${element}.${slot}`, set: g.id, tier, element, slot }],
      ),
    ),
  ),
);

/** Tranh một ô hàng (món, khung phẩm, huy hiệu hệ), để ShopGrid nạp trước. */
function wareImages(w: Ware): readonly string[] {
  const art = gearArtSrc(w.slot, w.set, w.profession);
  return art ? [art, tierFrameSrc(w.tier), `/art/elements/${w.element}.webp`] : [tierFrameSrc(w.tier)];
}

const wareName = (w: Ware) => `${SLOT_NAME[w.slot]}${w.profession ? ` ${PROFESSION_NAME[w.profession]}` : ""}`;

type Any = "all";

export default function GearStore({
  profile,
  disabled,
  onBuy,
}: {
  profile: Profile;
  disabled: boolean;
  onBuy: (a: ProfileAction) => void;
}) {
  const [set, setSet] = useState<string | Any>("all");
  const [tier, setTier] = useState<Tier | Any>("all");
  const [element, setElement] = useState<Element | Any>("all");
  const [slot, setSlot] = useState<GearSlot | Any>("all");
  const [profession, setProfession] = useState<Profession | Any>("all");
  const [open, setOpen] = useState<Ware | null>(null);
  const bagFull = profile.bag.length >= BAG_LIMIT;

  const wares = useMemo(
    () =>
      WARES.filter(
        (w) =>
          (set === "all" || w.set === set) &&
          (tier === "all" || w.tier === tier) &&
          (element === "all" || w.element === element) &&
          (slot === "all" || w.slot === slot) &&
          (profession === "all" || !w.profession || w.profession === profession),
      ),
    [set, tier, element, slot, profession],
  );

  const ownedOf = (w: Ware) =>
    profile.bag.filter((i) => i.slot === w.slot && i.element === w.element && i.tier === w.tier && i.set === w.set && (!w.profession || i.profession === w.profession))
      .length;

  const countText = `${wares.length} món, kho đồ ${profile.bag.length}/${BAG_LIMIT}`;
  const filters = (
    <div className="ui-filter-sticky flex flex-wrap items-center gap-2" role="group" aria-label="Lọc hàng">
      {/* Điện thoại (Shan đồng ý 23/12/2026): năm ô lọc nằm một hàng vuốt ngang thay vì xếp ba hàng. */}
      <div className="contents max-sm:-m-0.5 max-sm:flex max-sm:w-full max-sm:gap-2 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:p-0.5 max-sm:fade-x max-sm:[scrollbar-width:none] max-sm:[&>*]:max-w-none max-sm:[&>*]:shrink-0">
      <span className="text-caption font-semibold tracking-[0.12em] text-frame-gold uppercase max-sm:hidden">Lọc</span>
      <Select uiSize="sm" aria-label="Bộ" active={set !== "all"} value={set} onChange={(e) => setSet(e.target.value)}>
        <option value="all">Mọi bộ</option>
        {GEAR_SETS.map((g) => (
          <option key={g.id} value={g.id}>Bộ {g.name}</option>
        ))}
      </Select>
      <Select uiSize="sm" aria-label="Phẩm" active={tier !== "all"} value={String(tier)} onChange={(e) => setTier(e.target.value === "all" ? "all" : (Number(e.target.value) as Tier))}>
        <option value="all">Mọi phẩm</option>
        {SHOP_TIERS.map((t) => (
          <option key={t} value={t}>{TIER_COLOR_NAME[t]}, {SHOP_GEAR_PRICE[t]} vàng</option>
        ))}
      </Select>
      <ElementDropdown uiSize="sm" floating label="Hệ" showLabel value={element === "all" ? null : element} onChange={(e) => setElement(e ?? "all")} />
      <Select uiSize="sm" aria-label="Ô trang bị" active={slot !== "all"} value={slot} onChange={(e) => setSlot(e.target.value as GearSlot | Any)}>
        <option value="all">Mọi ô</option>
        {GEAR_SLOTS.map((s) => (
          <option key={s} value={s}>{SLOT_NAME[s]}</option>
        ))}
      </Select>
      {(slot === "all" || slot === "vuKhi") && (
        <ProfessionDropdown uiSize="sm" floating label="Nghề của vũ khí" showLabel alignEnd value={profession === "all" ? null : profession} onChange={(p) => setProfession(p ?? "all")} />
      )}
      </div>
      <span className="ml-auto text-caption text-on-wood-soft tabular-nums max-sm:hidden">{countText}</span>
    </div>
  );

  return (
    <section aria-label="Cửa hàng trang bị" className="flex flex-col gap-3 text-sm xl:min-h-0 xl:flex-1">
      {filters}
      <p className="text-caption text-on-wood-soft tabular-nums sm:hidden">{countText}</p>
      {wares.length === 0 ? (
        <p className="py-6 text-center text-on-wood-soft">Không có món nào theo bộ lọc này.</p>
      ) : (
        <ShopGrid
          items={wares}
          keyOf={(w) => w.key}
          imagesOf={wareImages}
          label="Trang bị bày bán"
          pageLabel="Trang hàng trang bị"
          renderCell={(w) => {
            const n = ownedOf(w);
            return (
              <ShopCell
                label={`${wareName(w)} ${TIER_COLOR_NAME[w.tier]} hệ ${ELEMENT_NAME[w.element]}, bộ ${getGearSet(w.set)?.name ?? ""}${n ? `, đang có ${n}` : ""}`}
                selected={open?.key === w.key}
                onClick={() => setOpen(w)}
                icon={<GearIcon slot={w.slot} element={w.element} tier={w.tier} set={w.set} profession={w.profession} className="size-full" />}
                count={n > 0 ? `×${n}` : undefined}
              />
            );
          }}
        />
      )}
      <FrameDialog narrow open={open !== null} title={open ? wareName(open) : ""} onClose={() => setOpen(null)}>
        {open && <WareDetail ware={open} profile={profile} owned={ownedOf(open)} disabled={disabled} bagFull={bagFull} onBuy={onBuy} />}
      </FrameDialog>
    </section>
  );
}

function WareDetail({
  ware,
  profile,
  owned,
  disabled,
  bagFull,
  onBuy,
}: {
  ware: Ware;
  profile: Profile;
  owned: number;
  disabled: boolean;
  bagFull: boolean;
  onBuy: (a: ProfileAction) => void;
}) {
  const { set, tier, element, slot, profession } = ware;
  const price = SHOP_GEAR_PRICE[tier] ?? 0;
  const short = profile.gold < price;
  const value = itemStat({ id: "", slot, element, tier, set, ...(profession ? { profession } : {}) }, profile.element);
  const def = getGearSet(set);
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center gap-3">
        <span className="grid size-24 shrink-0 place-items-center rounded-lg bg-black/40">
          <GearIcon slot={slot} element={element} tier={tier} set={set} profession={profession} className="size-[5.5rem]" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="tabular-nums text-on-wood">
            <span className={TIER_CLASS[tier]}>{TIER_COLOR_NAME[tier]}</span>, hệ {ELEMENT_NAME[element]}
          </p>
          <p className="tabular-nums text-on-wood">+{value} {STAT_NAME[SLOT_STAT[slot]]}</p>
          <p className="text-caption text-on-wood-soft tabular-nums">{owned > 0 ? `Đang có ${owned}` : "Chưa có"}</p>
        </div>
      </div>
      {def && (
        <div className="flex items-start gap-2 rounded-lg border border-frame-gold/50 bg-frame-gold/15 p-2 text-caption text-on-wood-soft">
          <SetEmblem set={def.id} className="size-8 shrink-0" />
          <p className="min-w-0">
            <span className="font-serif font-bold text-title-on-wood">Bộ {def.name}</span>: 6 món <span className="text-on-wood">{bonusText(def.six)}; {gearSetEffectText(def.id, 6)}</span>. Đủ 9 món thêm{" "}
            <span className="text-on-wood">{bonusText(def.nine)}; {gearSetEffectText(def.id, 9)}</span>.
          </p>
        </div>
      )}
      <p className="text-caption text-on-wood-soft">Chỉ số tính cho Đinh Bộ Lĩnh hệ {ELEMENT_NAME[profile.element]}; cùng hệ người mặc mạnh nhất.</p>
      <Button
        type="button"
        className="w-full tabular-nums"
        disabled={disabled || short || bagFull}
        title={bagFull ? "Kho đồ đã đầy" : short ? `Cần ${price} vàng` : undefined}
        aria-label={`Mua ${SLOT_NAME[slot]}${profession ? ` ${PROFESSION_NAME[profession]}` : ""} ${TIER_COLOR_NAME[tier]} hệ ${ELEMENT_NAME[element]}, ${price} vàng`}
        onClick={() => onBuy({ type: "buyGear", slot, element, set, tier, ...(profession ? { profession } : {}) })}
      >
        Mua – {price} vàng
      </Button>
      <p className="text-caption text-on-wood-soft">
        Kho đồ <span className="tabular-nums">{profile.bag.length}/{BAG_LIMIT}</span>
        {bagFull && " (đã đầy, bán bớt để mua thêm)"}. Mặc và ghép ở{" "}
        <SceneLink scene="PROFILE" className="ui-link text-frame-gold underline underline-offset-2">Doanh Trại</SceneLink>.
      </p>
    </div>
  );
}
