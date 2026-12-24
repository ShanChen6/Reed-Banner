"use client";

import { Select as UISelect, Button, buttonVariants, choiceVariants } from "@/components/ui";

// Kho đồ và 9 ô trang bị của Chơi thử (Tiến trình) và Chơi online, kèm cửa hàng trang bị. Luật nằm trong
// @/core (applyProfileAction); ở đây chỉ hiển thị và gửi thao tác, giống ProgressPanel.

import { useState } from "react";
import {
  BAG_LIMIT,
  companionById,
  ELEMENTS,
  GEAR_SETS,
  GEAR_SLOTS,
  equip,
  getGearSet,
  gearStats,
  itemStat,
  loadoutOf,
  MAIN_ID,
  mergeCost,
  PROFESSIONS,
  SELL_GOLD,
  SHOP_GEAR_PRICE,
  wearerOf,
  type Element,
  type GearItem,
  type GearSlot,
  type Profession,
  type Profile,
  type ProfileAction,
  type Tier,
} from "@/core";
import { EmptySlotIcon, GearIcon, SetEmblem } from "../art/gear";
import {
  ELEMENT_NAME,
  gearSetEffectText,
  gearText,
  PROFESSION_NAME,
  SLOT_NAME,
  TIER_COLOR_NAME,
} from "./labels";
import { PROFILE_ERROR } from "./ProgressPanel";

const nameOf = (id: string) =>
  id === MAIN_ID ? "Đinh Bộ Lĩnh" : (companionById(id)?.name ?? id);
const professionOf = (profile: Profile, id: string): Profession =>
  id === MAIN_ID ? profile.profession : companionById(id)!.profession;
const elementOf = (profile: Profile, id: string): Element =>
  id === MAIN_ID ? profile.element : companionById(id)!.element;

const SLOT_ORDER = Object.fromEntries(
  GEAR_SLOTS.map((s, i) => [s, i]),
) as Record<GearSlot, number>;
const byShelf = (a: GearItem, b: GearItem) =>
  SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] ||
  b.tier - a.tier ||
  a.element.localeCompare(b.element);

const signed = (value: number, suffix = "") =>
  `${value >= 0 ? "+" : ""}${value}${suffix}`;

export function activeBonusText(
  bonus: ReturnType<typeof gearStats>["bonuses"][number],
): string {
  const name = bonus.kind === "set"
    ? `Bộ ${getGearSet(bonus.id)?.name ?? bonus.id}`
    : `Cộng hưởng ${ELEMENT_NAME[bonus.id as Element]}`;
  const stats = Object.entries(bonus.bonus)
    .map(([stat, value]) => `${stat === "maxHp" ? "Máu" : stat.toUpperCase()} +${Math.round(value * 100)}%`)
    .join(", ");
  const effect = bonus.kind === "set" ? gearSetEffectText(bonus.id, bonus.level) : null;
  return `${name} ${bonus.level}: ${stats}${effect ? `; ${effect}` : ""}`;
}

/** So sánh đúng kết quả trang bị sau khi thay món cùng ô, kể cả mốc bộ/cộng hưởng. */
export function gearComparison(
  profile: Profile,
  character: string,
  item: GearItem,
): string | null {
  const profession = professionOf(profile, character);
  const element = elementOf(profile, character);
  const before = gearStats(loadoutOf(profile, character), element, profession);
  const next = equip(
    loadoutOf(profile, character),
    item,
    character === MAIN_ID ? undefined : profession,
  );
  if (!next.ok) return null;
  const after = gearStats(next.loadout, element, profession);
  const parts = (["atk", "maxHp", "def"] as const).flatMap((stat) => {
    const flat = after.flat[stat] - before.flat[stat];
    const percent = Math.round((after.percent[stat] - before.percent[stat]) * 100);
    const name = stat === "maxHp" ? "Máu" : stat.toUpperCase();
    return [flat ? `${name} ${signed(flat)}` : null, percent ? `${name} ${signed(percent, "%")}` : null].filter(Boolean);
  });
  return parts.length ? `So với đang mặc: ${parts.join(", ")}` : "So với đang mặc: không đổi tổng chỉ số";
}

const SHOP_TIERS = Object.keys(SHOP_GEAR_PRICE).map(Number) as Tier[];

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  stacked,
}: {
  label: string;
  value: T;
  options: readonly { value: T; text: string }[];
  onChange: (v: T) => void;
  /** Nhãn nằm trên ô chọn (form mua đồ). */
  stacked?: boolean;
}) {
  return (
    <label className={stacked ? "flex min-w-0 flex-col gap-1 text-caption text-on-wood-soft" : "flex items-center gap-1"}>
      <span className={stacked ? undefined : "opacity-70"}>{label}</span>
      <UISelect
        value={value}
        onChange={(e) => onChange(e.target.value as T)}

      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.text}
          </option>
        ))}
      </UISelect>
    </label>
  );
}

/**
 * `teamIds` là đội mang vào trận (nhân vật chính và nhân vật kèm). `locked` khi đang đánh: chỉ xem.
 * Bấm món trong túi để chọn (tối đa 3); 1 món thì mặc, tháo hoặc bán, 3 món thì ghép.
 */
export default function GearPanel({
  profile,
  teamIds,
  locked,
  onAction,
  noShop,
}: {
  profile: Profile;
  teamIds: readonly string[];
  locked: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Ẩn phần mua đồ (sảnh Giao Tranh): mua ở Cửa Hàng. */
  noShop?: boolean;
}) {
  const [who, setWho] = useState<string>(MAIN_ID);
  const [picked, setPicked] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const character = teamIds.includes(who) ? who : MAIN_ID;
  const disabled = locked || busy;
  const commit = (a: ProfileAction) => {
    setBusy(true);
    void onAction(a).then((error) => {
      setBusy(false);
      setMessage(
        error
          ? (PROFILE_ERROR[error as keyof typeof PROFILE_ERROR] ?? error)
          : null,
      );
      if (!error) setPicked([]);
    });
  };
  const toggle = (id: string) =>
    setPicked((cur) =>
      cur.includes(id)
        ? cur.filter((x) => x !== id)
        : cur.length >= 3
          ? [...cur.slice(1), id]
          : [...cur, id],
    );

  const loadout = loadoutOf(profile, character);
  const profession = professionOf(profile, character);
  const stats = gearStats(loadout, elementOf(profile, character), profession);
  const bySlot = (slot: GearSlot): GearItem | undefined =>
    slot === "vuKhi"
      ? loadout.weapons[profession]
      : loadout.slots[slot as Exclude<GearSlot, "vuKhi">];
  const items = picked.flatMap((id) =>
    profile.bag.filter((it) => it.id === id),
  );
  const one = items.length === 1 ? items[0]! : null;
  const wearer = one ? wearerOf(profile, one.id) : null;

  return (
    <section
      aria-label="Trang bị"
      className="ui-frame-inset rounded-lg p-3 text-caption text-on-wood"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">
          Trang bị – Kho đồ {profile.bag.length}/{BAG_LIMIT}
        </h2>
        <span className="tabular-nums">Vàng: {profile.gold}</span>
        {message && <span className="text-danger">{message}</span>}
      </div>
      {locked && (
        <p className="mb-2 opacity-70">
          Đang trong trận: đổi trang bị sau khi trận kết thúc.
        </p>
      )}

      <div
        className="mb-2 flex flex-wrap gap-1"
        role="tablist"
        aria-label="Tướng quân"
      >
        {teamIds.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={character === id}
            onClick={() => setWho(id)}
            className={choiceVariants({ size: "sm", className: "min-h-8 pointer-coarse:min-h-11 px-2 text-caption" })}
          >
            {nameOf(id)}
          </button>
        ))}
      </div>

      <div
        className="flex flex-wrap items-center gap-1"
        aria-label={`Ô trang bị của ${nameOf(character)}`}
      >
        {GEAR_SLOTS.map((slot) => {
          const item = bySlot(slot);
          return (
            <button
              key={slot}
              type="button"
              disabled={disabled || !item}
              onClick={() =>
                item && commit({ type: "unequip", character, item: item.id })
              }
              title={
                item
                  ? `${gearText(item)}, bấm để tháo`
                  : `${SLOT_NAME[slot]}: trống`
              }
              className="rounded-lg disabled:cursor-default"
            >
              {item ? (
                <GearIcon
                  slot={slot}
                  element={item.element}
                  tier={item.tier}
                  set={item.set}
                  profession={slot === "vuKhi" ? profession : undefined}
                  className="size-9"
                />
              ) : (
                <EmptySlotIcon slot={slot} className="size-9" />
              )}
            </button>
          );
        })}
        <span className="ml-1 tabular-nums opacity-80">
          +{stats.flat.atk} Công, +{stats.flat.maxHp} Máu, +{stats.flat.def}{" "}
          Thủ, +{Math.round(stats.percent.atk * 100)}% Công, +{Math.round(stats.percent.maxHp * 100)}% Máu, +{Math.round(stats.percent.def * 100)}% Thủ
        </span>
      </div>
      {stats.bonuses.length > 0 && (
        <ul className="mt-1 space-y-0.5 opacity-80" aria-label="Thưởng bộ và cộng hưởng đang kích hoạt">
          {stats.bonuses.map((bonus) => (
            <li key={`${bonus.kind}-${bonus.id}-${bonus.level}`} className="flex items-center gap-1">
              {bonus.kind === "set" && <SetEmblem set={bonus.id} className="size-4 shrink-0" />}
              {activeBonusText(bonus)}
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-3 mb-1 font-semibold">Kho đồ</h3>
      {profile.bag.length === 0 ? (
        <p className="opacity-60">
          Chưa có món nào. Thắng trận chắc chắn rơi 1 món; cũng có thể mua ở{" "}
          {noShop ? "Cửa Hàng" : "cửa hàng bên dưới"}.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-1">
          {[...profile.bag].sort(byShelf).map((it) => {
            const on = picked.includes(it.id);
            const worn = wearerOf(profile, it.id);
            return (
              <li key={it.id} className="relative">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(it.id)}
                  title={`${gearText(it)}${worn ? `, ${nameOf(worn)} đang mặc` : ""}`}
                  className={`rounded-lg ${on ? "ring-2 ring-frame-gold" : ""}`}
                >
                  <GearIcon
                    slot={it.slot}
                    element={it.element}
                    tier={it.tier}
                    set={it.set}
                    profession={it.profession}
                    className="size-9"
                  />
                </button>
                {worn && (
                  <span className="pointer-events-none absolute -top-1 -right-1 rounded-full bg-jade px-1 text-[11px] font-bold text-ink">
                    {nameOf(worn).split(" ").at(-1)![0]}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {items.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-frame-line-soft bg-wood-inset p-1.5">
          {one ? (
            <>
              <span className="min-w-0 flex-1">
                {gearText(one)}
                {wearer && (
                  <span className="opacity-70">
                    {" "}
                    , {nameOf(wearer)} đang mặc
                  </span>
                )}
                <span className="block opacity-70">
                  +{itemStat(one, elementOf(profile, character))} chỉ số, {gearComparison(profile, character, one)}
                </span>
              </span>
              {wearer !== character && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    commit({ type: "equip", character, item: one.id })
                  }
                  className={buttonVariants({ size: "sm", className: "min-h-8 pointer-coarse:min-h-11 px-2 text-caption" })}
                >
                  Mặc cho {nameOf(character)}
                </button>
              )}
              {wearer && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    commit({ type: "unequip", character: wearer, item: one.id })
                  }
                  className={buttonVariants({ variant: "secondary", size: "sm", className: "min-h-8 pointer-coarse:min-h-11 px-2 text-caption" })}
                >
                  Tháo
                </button>
              )}
              <button
                type="button"
                disabled={disabled}
                onClick={() => commit({ type: "sell", item: one.id })}
                className={buttonVariants({ variant: "secondary", size: "sm", className: "min-h-8 pointer-coarse:min-h-11 px-2 text-caption" })}
              >
                Bán +{SELL_GOLD[one.tier]}
              </button>
            </>
          ) : items.length === 3 ? (
            <>
              <span className="min-w-0 flex-1">
                Ghép 3 món thành 1 món phẩm cao hơn, giữ bộ của món chọn đầu
                tiên.
              </span>
              <Button variant="primary"
                type="button"
                disabled={disabled}
                onClick={() =>
                  commit({ type: "merge", items: picked, main: 0 })
                }

              >
                Ghép (−{mergeCost(items[0]!.tier)} vàng)
              </Button>
            </>
          ) : (
            <span className="flex-1 opacity-70">
              Chọn thêm để đủ 3 món cùng ô, cùng hệ, cùng phẩm rồi ghép.
            </span>
          )}
          <button
            type="button"
            onClick={() => setPicked([])}
            className={buttonVariants({ variant: "secondary", size: "sm", className: "min-h-8 pointer-coarse:min-h-11 px-2 text-caption" })}
          >
            Bỏ chọn
          </button>
        </div>
      )}

      {!noShop && (
        <>
          <h3 className="mt-3 mb-1 font-semibold">Cửa hàng trang bị</h3>
          <GearShop profile={profile} disabled={disabled} onBuy={commit} />
        </>
      )}
      <p className="mt-2 opacity-60">
        Mỗi món chỉ một người mặc. Vũ khí của Đinh Bộ Lĩnh giữ riêng theo nghề;
        phó tướng chỉ mặc vũ khí đúng nghề. Ghép cần 3 món cùng ô, cùng hệ,
        cùng phẩm (vũ khí cùng nghề).
      </p>
    </section>
  );
}

/** Cửa hàng trang bị: chọn ô, nghề (vũ khí), hệ, bộ, phẩm rồi mua. Dùng ở bảng Trang bị và phân cảnh Hồ sơ. */
export function GearShop({
  profile,
  disabled,
  onBuy,
}: {
  profile: Profile;
  disabled: boolean;
  onBuy: (a: ProfileAction) => void;
}) {
  const [order, setOrder] = useState<{
    slot: GearSlot;
    element: Element;
    set: string;
    tier: Tier;
    profession: Profession;
  }>({
    slot: "vuKhi",
    element: profile.element,
    set: GEAR_SETS[0]!.id,
    tier: SHOP_TIERS[0]!,
    profession: profile.profession,
  });
  const price = SHOP_GEAR_PRICE[order.tier] ?? 0;
  return (
    <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <Select
        stacked
        label="Ô"
        value={order.slot}
        options={GEAR_SLOTS.map((s) => ({ value: s, text: SLOT_NAME[s] }))}
        onChange={(slot) => setOrder({ ...order, slot })}
      />
      {order.slot === "vuKhi" && (
        <Select
        stacked
          label="Nghề"
          value={order.profession}
          options={PROFESSIONS.map((p) => ({
            value: p,
            text: PROFESSION_NAME[p],
          }))}
          onChange={(p) => setOrder({ ...order, profession: p })}
        />
      )}
      <Select
        stacked
        label="Hệ"
        value={order.element}
        options={ELEMENTS.map((e) => ({ value: e, text: ELEMENT_NAME[e] }))}
        onChange={(element) => setOrder({ ...order, element })}
      />
      <Select
        stacked
        label="Bộ"
        value={order.set}
        options={GEAR_SETS.map((g) => ({ value: g.id, text: g.name }))}
        onChange={(set) => setOrder({ ...order, set })}
      />
      <Select
        stacked
        label="Phẩm"
        value={String(order.tier)}
        options={SHOP_TIERS.map((t) => ({
          value: String(t),
          text: `${TIER_COLOR_NAME[t]} (${SHOP_GEAR_PRICE[t]} vàng)`,
        }))}
        onChange={(t) => setOrder({ ...order, tier: Number(t) as Tier })}
      />
      <Button
        type="button"
        className="col-span-2 min-h-11 sm:col-span-1"
        disabled={disabled || profile.gold < price}
        onClick={() =>
          onBuy({
            type: "buyGear",
            slot: order.slot,
            element: order.element,
            set: order.set,
            tier: order.tier,
            ...(order.slot === "vuKhi" ? { profession: order.profession } : {}),
          })
        }
      >
        Mua – {price} vàng
      </Button>
    </div>
  );
}
