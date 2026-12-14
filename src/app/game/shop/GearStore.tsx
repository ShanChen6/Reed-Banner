"use client";

// Tab Trang bị của Cửa Hàng (Shan chọn 14/12/2026): cột trái chọn bộ, phẩm, hệ, nghề; giữa lưới 3×3 icon chín ô trang bị;
// phải ô chi tiết món đang chọn (chỉ số, đang có, thưởng bộ, nút mua). Dưới 1280px ba phần xếp dọc. Giá, chỉ số và luật mua nằm trong @/core (SHOP_GEAR_PRICE, itemStat, buyGear); ở đây chỉ hiển thị.

import { useState } from "react";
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
import { Button, ChoiceChip } from "@/components/ui";
import { cn } from "@/lib/cn";
import { GearIcon, SetEmblem } from "../art/gear";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { ELEMENT_NAME, PROFESSION_NAME, SLOT_NAME, TIER_CLASS, TIER_COLOR_NAME } from "../battle/labels";
import { SceneLink } from "../SceneContext";

const SHOP_TIERS = Object.keys(SHOP_GEAR_PRICE).map(Number) as Tier[];
const STAT_NAME = { atk: "Công", maxHp: "Máu", def: "Thủ" } as const;

const bonusText = (b: StatBonus) =>
  Object.entries(b)
    .map(([stat, v]) => `${STAT_NAME[stat as keyof typeof STAT_NAME]} +${Math.round((v ?? 0) * 100)}%`)
    .join(", ");

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1.5">
      <span className="text-caption font-semibold tracking-[0.12em] text-frame-gold uppercase">{label}</span>
      {/* Điện thoại: một hàng cuộn ngang để bảng chọn không chiếm nửa màn hình. */}
      <div className="flex min-w-0 items-center gap-2 max-sm:-my-1 max-sm:overflow-x-auto max-sm:py-1 sm:flex-wrap [&>*]:shrink-0">{children}</div>
    </div>
  );
}

export default function GearStore({
  profile,
  disabled,
  onBuy,
}: {
  profile: Profile;
  disabled: boolean;
  onBuy: (a: ProfileAction) => void;
}) {
  const [set, setSet] = useState<string>(GEAR_SETS[0]!.id);
  const [tier, setTier] = useState<Tier>(SHOP_TIERS[0]!);
  const [element, setElement] = useState<Element>(profile.element);
  const [profession, setProfession] = useState<Profession>(profile.profession);
  const [slot, setSlot] = useState<GearSlot>(GEAR_SLOTS[0]!);
  const price = SHOP_GEAR_PRICE[tier] ?? 0;
  const bagFull = profile.bag.length >= BAG_LIMIT;
  const def = getGearSet(set);

  const ownedOf = (s: GearSlot) =>
    profile.bag.filter(
      (i) => i.slot === s && i.element === element && i.tier === tier && i.set === set && (s !== "vuKhi" || i.profession === profession),
    ).length;
  const icon = (s: GearSlot, className: string) => (
    <GearIcon slot={s} element={element} tier={tier} set={set} profession={s === "vuKhi" ? profession : undefined} className={className} />
  );

  const weapon = slot === "vuKhi";
  const value = itemStat({ id: "", slot, element, tier, set, ...(weapon ? { profession } : {}) }, profile.element);
  const owned = ownedOf(slot);
  const short = profile.gold < price;
  const itemName = `${SLOT_NAME[slot]}${weapon ? ` ${PROFESSION_NAME[profession]}` : ""}`;

  return (
    <section
      aria-label="Cửa hàng trang bị"
      className="grid grid-cols-1 gap-4 text-sm md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:min-h-0 xl:flex-1 xl:grid-cols-[15rem_minmax(0,1fr)_18rem]"
    >
      <div className="ui-frame-inset flex min-w-0 flex-col gap-3 p-3 md:col-span-2 xl:col-span-1 xl:self-start">
        <h2 className="ui-title-on-wood font-serif text-lg font-bold">Chọn hàng</h2>
        <Row label="Bộ">
          {GEAR_SETS.map((g) => (
            <ChoiceChip key={g.id} selected={set === g.id} onClick={() => setSet(g.id)}>
              <SetEmblem set={g.id} className="size-5" />
              {g.name}
            </ChoiceChip>
          ))}
        </Row>
        <Row label="Phẩm">
          {SHOP_TIERS.map((t) => (
            <ChoiceChip key={t} selected={tier === t} onClick={() => setTier(t)}>
              <span className={TIER_CLASS[t]} aria-hidden>◆</span>
              {TIER_COLOR_NAME[t]} <span className="tabular-nums opacity-70">{SHOP_GEAR_PRICE[t]} vàng</span>
            </ChoiceChip>
          ))}
        </Row>
        <Row label="Hệ">
          {ELEMENTS.map((e) => (
            <ChoiceChip key={e} selected={element === e} onClick={() => setElement(e)} title={ELEMENT_NAME[e]} aria-label={ELEMENT_NAME[e]} className="px-2">
              <ElementIcon element={e} className="size-5" />
            </ChoiceChip>
          ))}
        </Row>
        <Row label="Nghề (vũ khí)">
          {PROFESSIONS.map((p) => (
            <ChoiceChip key={p} selected={profession === p} onClick={() => setProfession(p)} title={PROFESSION_NAME[p]} aria-label={PROFESSION_NAME[p]} className="px-2">
              <ProfessionIcon profession={p} className="size-5" />
            </ChoiceChip>
          ))}
        </Row>
      </div>

      {/* Lưới 3×3 chín ô trang bị, chỉ icon; bấm một ô để xem chi tiết bên phải. */}
      <ul aria-label="Chín ô trang bị" className="grid grid-cols-3 content-start gap-2 max-md:order-2 xl:content-center">
        {GEAR_SLOTS.map((s) => {
          const on = s === slot;
          const n = ownedOf(s);
          return (
            <li key={s} className="min-w-0">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setSlot(s)}
                title={SLOT_NAME[s]}
                className={cn(
                  "relative flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border p-2 transition-colors xl:max-h-36",
                  on ? "border-frame-gold bg-frame-gold/15" : "border-frame-line-soft bg-wood-inset hover:border-frame-gold/60",
                )}
              >
                {icon(s, "size-3/5 max-h-20")}
                <span className={cn("max-w-full truncate text-caption", on ? "font-bold text-title-on-wood" : "text-on-wood-soft")}>{SLOT_NAME[s]}</span>
                {n > 0 && (
                  <span className="absolute top-1 right-1 rounded bg-black/70 px-1 text-caption tabular-nums text-on-wood" aria-label={`Đang có ${n}`}>
                    ×{n}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <aside aria-label="Chi tiết món hàng" className="ui-frame-inset flex min-w-0 flex-col gap-3 p-3 max-md:order-1 xl:self-start">
        <div className="flex items-center gap-3">
          <span className="grid size-20 shrink-0 place-items-center rounded-lg bg-black/40">{icon(slot, "size-[4.5rem]")}</span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="truncate font-serif text-base font-bold text-title-on-wood">{itemName}</p>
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
              <span className="font-serif font-bold text-title-on-wood">Bộ {def.name}</span>: 6 món <span className="text-on-wood">{bonusText(def.six)}</span>, đủ 9 món thêm{" "}
              <span className="text-on-wood">{bonusText(def.nine)}</span>.
            </p>
          </div>
        )}
        <p className="text-caption text-on-wood-soft">Chỉ số tính cho Đinh Bộ Lĩnh hệ {ELEMENT_NAME[profile.element]}; cùng hệ người mặc mạnh nhất.</p>
        <Button
          type="button"
          className="w-full tabular-nums"
          disabled={disabled || short || bagFull}
          title={bagFull ? "Kho đồ đã đầy" : short ? `Cần ${price} vàng` : undefined}
          aria-label={`Mua ${itemName} ${TIER_COLOR_NAME[tier]} hệ ${ELEMENT_NAME[element]}, ${price} vàng`}
          onClick={() => onBuy({ type: "buyGear", slot, element, set, tier, ...(weapon ? { profession } : {}) })}
        >
          Mua – {price} vàng
        </Button>
        <p className="text-caption text-on-wood-soft">
          Kho đồ <span className="tabular-nums">{profile.bag.length}/{BAG_LIMIT}</span>
          {bagFull && " (đã đầy, bán bớt để mua thêm)"}. Mặc và ghép ở{" "}
          <SceneLink scene="PROFILE" className="ui-link text-frame-gold underline underline-offset-2">Doanh Trại</SceneLink>.
        </p>
      </aside>
    </section>
  );
}
