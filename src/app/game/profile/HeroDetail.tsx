"use client";

// Vùng phải của tab Tướng sĩ: tên, cấp, hệ, nghề và trạng thái đội hình; tranh nhân vật với 9 ô trang bị quanh;
// ba thẻ Tổng quan / Kỹ năng / Chi tiết. Mọi số lấy từ @/core (profileTeam, gearStats…); ở đây không có công thức
// riêng. Bấm ô trang bị mở GearPicker cho đúng ô đó.

import { ArrowLeftIcon, ArrowRightIcon, Button, UsersIcon } from "@/components/ui";
import { ElementDropdown, ProfessionDropdown } from "../art/KindDropdown";
import LevelPanel from "./LevelPanel";
import SkillsTab from "./SkillsTab";
import StatRadar from "./StatRadar";
import CompareDialog from "./CompareDialog";
import { StatExplained, StatList } from "./stats";
import { useMemo, useState } from "react";
import {
  bestGearChanges,
  breakthroughOf,
  characterSkills,
  equippedItems,
  getGearSet,
  loadoutOf,
  LEADER_PROFESSIONS,
  MAIN_ID,
  progressOf,
  aptitudesOf,
  companionById,
  ELEMENT_RESONANCE,
  itemStat,
  mainCharacter,
  SLOT_STAT,
  type FighterConfig,
  type GearItem,
  type GearSlot,
  type GearStat,
  type StatBonus,
  type NonWeaponSlot,
  type Profile,
  type ProfileAction,
} from "@/core";
import { EmptySlotIcon, GearIcon, SetEmblem } from "../art/gear";
import { ElementIcon, ELEMENT_COLOR, ProfessionIcon } from "../art/icons";
import { ProfileArt } from "../art/ProfileArt";
import { stageBackdropUrl } from "../art/portrait-data";
import { SkillIcon } from "../art/skills";
import { ELEMENT_NAME, gearSetEffectText, gearText, PROFESSION_NAME, SLOT_NAME, STAT_NAME, TIER_CLASS } from "../battle/labels";
import { FrameDialog, HoverCard } from "@/components/game-ui";
import { heroSummary } from "./heroTraits";
import { PlusGlyph, TeamGlyph } from "./glyphs";
import { fighterOf, nameOf } from "./roster";
import Biography from "./Biography";

/** Ô trang bị hai bên tranh; vũ khí đứng giữa phía dưới. Đúng 9 ô như luật trang bị. */
export const LEFT_SLOTS: readonly NonWeaponSlot[] = ["dinhMao", "yPhuc", "hoThu", "baoNgoa"];
export const RIGHT_SLOTS: readonly NonWeaponSlot[] = ["gioiChi", "hangLien", "hoPhu", "ngocBoi"];

/** Món đang mặc ở một ô (vũ khí theo nghề hiện tại). */
export function slotItem(profile: Profile, id: string, slot: GearSlot, profession: FighterConfig["profession"]): GearItem | undefined {
  const loadout = loadoutOf(profile, id);
  return slot === "vuKhi" ? loadout.weapons[profession] : loadout.slots[slot as NonWeaponSlot];
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

type Sub = "overview" | "skills" | "details";
const SUBS: readonly { id: Sub; name: string }[] = [
  { id: "overview", name: "Tổng quan" },
  { id: "skills", name: "Kỹ năng" },
  { id: "details", name: "Chi tiết" },
];

export default function HeroDetail({
  profile,
  id,
  busy,
  onAction,
  openSlot,
  onOpenSlot,
  onBack,
  onPick,
  onStep,
  heroOpener,
}: {
  profile: Profile;
  id: string;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Ô đang mở bảng chọn đồ (để tô viền). */
  openSlot: GearSlot | null;
  onOpenSlot: (slot: GearSlot) => void;
  /** Điện thoại: quay lại danh sách. */
  onBack?: () => void;
  /** Máy tính bảng không có cột danh sách: mở bảng chọn tướng, và sang tướng trước, sau. */
  onPick?: () => void;
  onStep?: (by: 1 | -1) => void;
  /** Hàm sang tướng khác (bấm tên trong Quan hệ); null nếu chưa có tướng đó. */
  heroOpener?: (id: string) => (() => void) | null;
}) {
  const [sub, setSub] = useState<Sub>("overview");
  const [dialog, setDialog] = useState<"compare" | "explain" | null>(null);
  const fighter = fighterOf(profile, id);
  const bare = fighterOf(profile, id, false);
  const stageArt = stageBackdropUrl(fighter.element);
  const progress = progressOf(profile, id);
  const worn = equippedItems(loadoutOf(profile, id), fighter.profession);
  const name = nameOf(id);
  const better = useMemo(() => bestGearChanges(profile, id).length > 0, [profile, id]);

  const slot = (s: GearSlot) => (
    <GearSlotButton
      key={s}
      slot={s}
      item={slotItem(profile, id, s, fighter.profession)}
      worn={worn}
      element={fighter.element}
      profession={fighter.profession}
      selected={openSlot === s}
      onClick={() => onOpenSlot(s)}
    />
  );

  const leaderKind = (showLabel: boolean) => (
    <>
      <ElementDropdown label="Hệ của thủ lĩnh" allLabel={null} showLabel={showLabel} alignEnd={!showLabel} uiSize="sm" value={profile.element} disabled={busy}
        onChange={(element) => element && void onAction({ type: "chooseLeader", element, profession: profile.profession })} />
      <ProfessionDropdown label="Nghề của thủ lĩnh" allLabel={null} showLabel={showLabel} alignEnd={!showLabel} uiSize="sm" professions={LEADER_PROFESSIONS} value={profile.profession} disabled={busy}
        onChange={(profession) => profession && void onAction({ type: "chooseLeader", element: profile.element, profession })} />
    </>
  );

  return (
    // Từ 1280px (Shan 22/12/2026, mẫu "không cuộn"): tranh và 9 ô cố định bên trái, ba tab bên phải tự cuộn trong cột.
    <div className="flex flex-col xl:h-full xl:min-h-0">
      {/* Điện thoại (Shan 24/12/2026: nhiều hàng thẻ trông dày): một hàng dính đỉnh thay cho ba thẻ của màn, gồm lối về danh sách, tên và đội. */}
      {onBack && (
        <div className="ui-tabbar-sticky flex flex-wrap items-center gap-x-2.5 gap-y-1.5 lg:hidden">
          <Button variant="secondary" size="icon" aria-label="Danh sách tướng quân" onClick={onBack}><ArrowLeftIcon className="size-5" /></Button>
          <div className="min-w-0 flex-1">
            <h2 className="barracks-title font-serif text-xl leading-tight font-bold break-words">{name}</h2>
            <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-on-wood-soft">
              Cấp {progress.level}{breakthroughOf(progress) > 0 && `, đột phá ${breakthroughOf(progress)}`}
              {id !== MAIN_ID && (
                <>
                  <ElementIcon element={fighter.element} className="size-4" /><span className="sr-only">Hệ {ELEMENT_NAME[fighter.element]}</span>
                  <ProfessionIcon profession={fighter.profession} className="size-4" /><span className="sr-only">{PROFESSION_NAME[fighter.profession]}</span>
                </>
              )}
            </p>
          </div>
          {id === MAIN_ID ? leaderKind(false) : <TeamControl profile={profile} id={id} busy={busy} onAction={onAction} />}
        </div>
      )}

      <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[var(--frame-line-soft)] pb-3 ${onBack ? "max-lg:hidden" : ""}`}>
        {onStep && (
          <div className="flex gap-1.5">
            <Button variant="secondary" size="icon" aria-label="Tướng trước" onClick={() => onStep(-1)}><ArrowLeftIcon className="size-5" /></Button>
            <Button variant="secondary" size="icon" aria-label="Tướng sau" onClick={() => onStep(1)}><ArrowRightIcon className="size-5" /></Button>
          </div>
        )}
        <h2 className="barracks-title mr-1 min-w-0 font-serif text-2xl font-bold break-words sm:text-[1.7rem]">{name}</h2>
        {/* Điện thoại và máy tính bảng thì hàng tên chật: bậc đột phá xem ở thanh kinh nghiệm. */}
        <span className="barracks-pill"><span>Cấp {progress.level}{breakthroughOf(progress) > 0 && <span className="max-xl:hidden tab-land:hidden">, đột phá {breakthroughOf(progress)}</span>}</span></span>
        {/* Hệ và nghề của thủ lĩnh đổi ngay ở dòng tên (Shan 23/12/2026); tướng khác thì cố định. */}
        {id === MAIN_ID ? (
          leaderKind(true)
        ) : (
          <>
            <span className="barracks-pill">
              <ElementIcon element={fighter.element} className="size-4" />{" "}
              <span className="max-sm:sr-only tab-land:max-[1199px]:sr-only">{ELEMENT_NAME[fighter.element]}</span>
            </span>
            <span className="barracks-pill">
              <ProfessionIcon profession={fighter.profession} className="size-4" />{" "}
              <span className="max-sm:sr-only tab-land:max-[1199px]:sr-only">{PROFESSION_NAME[fighter.profession]}</span>
            </span>
          </>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <TeamControl profile={profile} id={id} busy={busy} onAction={onAction} />
          {onPick && <Button variant="secondary" aria-haspopup="dialog" onClick={onPick}><UsersIcon className="size-5" /> Đổi tướng</Button>}
        </div>
      </div>

      <div className="mt-3 flex flex-col xl:grid xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-4">
      {/* Tranh và 9 ô: khung cao cố định nên đổi nhân vật không làm nhảy bố cục; từ 1280px cao bằng cột. */}
      <div
        className="barracks-stage relative grid overflow-hidden h-[clamp(18rem,42vh,26rem)] xl:h-full xl:min-h-[20rem] grid-cols-[auto_minmax(0,1fr)_auto] gap-2 rounded-lg p-2 sm:gap-3 sm:p-3"
        style={{
          ["--stage-tint" as string]: `${ELEMENT_COLOR[fighter.element]}66`,
          ...(stageArt
            ? {
                backgroundImage: `linear-gradient(180deg, transparent 60%, color-mix(in srgb, var(--wood-inset) 75%, transparent)), url(${stageArt})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : {}),
        }}
      >
        <div className="z-10 flex flex-col justify-between" aria-label="Ô trang bị bên trái">
          {LEFT_SLOTS.map(slot)}
        </div>
        <div className="flex min-h-0 min-w-0 flex-col items-center gap-2">
          <div className={`relative flex min-h-0 w-full flex-1 items-end justify-center ${stageArt ? "-mb-7" : ""}`}>
            {/* Bóng tiếp đất dưới chân để nhân vật đứng trên nền tranh chứ không lơ lửng giữa vầng sáng. */}
            {stageArt && <span aria-hidden className="barracks-ground" />}
            <ProfileArt
              key={id}
              id={id}
              element={fighter.element}
              profession={fighter.profession}
              figure
              className="barracks-art drop-shadow-[0_8px_14px_color-mix(in_srgb,var(--black)_80%,transparent)]"
              fallbackClassName="relative mb-4 size-40 drop-shadow-[0_6px_10px_color-mix(in_srgb,var(--black)_80%,transparent)] sm:size-48"
            />
          </div>
          <div className="relative z-10">{slot("vuKhi")}</div>
          <button
            type="button"
            disabled={busy || !better}
            onClick={() => void onAction({ type: "equipBest", character: id })}
            className="barracks-btn relative z-10 min-h-9 pointer-coarse:min-h-11 rounded-lg px-3 text-sm disabled:opacity-60"
          >
            {better ? "Mặc đồ tốt nhất" : "Đang mặc tốt nhất"}
          </button>
        </div>
        <div className="z-10 flex flex-col justify-between" aria-label="Ô trang bị bên phải">
          {RIGHT_SLOTS.map(slot)}
        </div>
      </div>

      <div className="mt-3 flex min-h-0 flex-col xl:mt-0">
      <div className="barracks-subtabs grid shrink-0 grid-cols-3 gap-1.5" role="tablist" aria-label={`Thông tin ${name}`}>
        {SUBS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`hero-sub-${t.id}`}
            aria-selected={sub === t.id}
            aria-controls="hero-sub-panel"
            onClick={() => setSub(t.id)}
            className={`barracks-tab min-h-10 pointer-coarse:min-h-11 rounded-lg px-1 font-serif text-sm font-semibold whitespace-nowrap sm:px-2 sm:text-base ${sub === t.id ? "is-on" : ""}`}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* key: đổi tướng hoặc đổi thẻ thì cột cuộn về đầu. */}
      <div
        key={`${id}-${sub}`}
        id="hero-sub-panel"
        role="tabpanel"
        aria-labelledby={`hero-sub-${sub}`}
        className="barracks-scroll ui-scroll-col mt-3 xl:min-h-0 xl:flex-1 xl:overflow-y-auto"
      >
        {sub === "overview" && (
          <Overview profile={profile} id={id} fighter={fighter} bare={bare} busy={busy} onAction={onAction} onOpen={setDialog} />
        )}
        {sub === "skills" && <SkillsTab profile={profile} id={id} fighter={fighter} busy={busy} onAction={onAction} />}
        {sub === "details" && <Biography key={id} id={id} name={nameOf(id)} element={fighter.element} profession={fighter.profession} heroOpener={heroOpener} />}
      </div>
      </div>
      </div>
      {dialog === "compare" && <CompareDialog profile={profile} id={id} onClose={() => setDialog(null)} />}
      {dialog === "explain" && (
        <FrameDialog open narrow reading title={`Chỉ số của ${name}`} onClose={() => setDialog(null)}>
          <StatExplained fighter={fighter} bare={bare} />
        </FrameDialog>
      )}
    </div>
  );
}

function TeamControl({
  profile,
  id,
  busy,
  onAction,
}: {
  profile: Profile;
  id: string;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
}) {
  const [open, setOpen] = useState<string | null>(null);
  // Ba trạng thái (chủ tướng, đang trong đội, thêm vào đội) cùng một cỡ viên nhãn nên đổi tướng không xê dịch hàng.
  if (id === MAIN_ID)
    return (
      <span className="barracks-pill is-team is-gold tab-land:hidden!">
        <TeamGlyph className="size-4" /> Chủ tướng, luôn ra trận
      </span>
    );
  if (profile.team.includes(id))
    return (
      <span className="barracks-pill is-team is-gold">
        <TeamGlyph className="size-4" /> <span className="first-letter:uppercase inline-block"><span className="max-lg:hidden">Đang </span>trong đội<span className="max-lg:hidden tab-land:hidden"> hình</span></span>
      </span>
    );
  if (open !== id)
    return (
      <button type="button" disabled={busy} onClick={() => setOpen(id)} className="barracks-pill is-team is-add disabled:opacity-50">
        <PlusGlyph className="size-4" /> <span className="first-letter:uppercase inline-block"><span className="max-lg:hidden">Thêm </span>vào đội<span className="max-lg:hidden tab-land:hidden"> hình</span></span>
      </button>
    );
  // Đội 3vs3 luôn đủ 2 nhân vật kèm, nên thêm người là thay một người đang ra trận.
  return (
    <div role="group" aria-label="Chọn người được thay" className="flex flex-wrap items-center gap-1.5 text-sm">
      <span className="text-[var(--on-wood-soft)]">Thay cho:</span>
      {profile.team.map((t, i) => (
        <button
          key={t}
          type="button"
          disabled={busy}
          onClick={() =>
            void onAction({ type: "chooseTeam", companions: profile.team.map((x, j) => (j === i ? id : x)) }).then((e) => {
              if (!e) setOpen(null);
            })
          }
          className="barracks-btn min-h-10 pointer-coarse:min-h-11 rounded-lg px-3 disabled:opacity-50"
        >
          {nameOf(t)}
        </button>
      ))}
      <button type="button" onClick={() => setOpen(null)} className="min-h-10 pointer-coarse:min-h-11 rounded-lg px-2 text-[var(--on-wood-soft)] hover:text-on-wood">
        Hủy
      </button>
    </div>
  );
}

/** Một mốc thưởng (6 hoặc 9 món): sáng khi đã đủ món. */
function BonusLine({ need, have, bonus, effect }: { need: 6 | 9; have: number; bonus: StatBonus; effect?: string | null }) {
  const on = have >= need;
  const text = (Object.entries(bonus) as [GearStat, number][]).map(([s, v]) => `${STAT_NAME[s]} +${pct(v)}`).join(", ");
  return <li className={on ? "font-semibold text-success" : "text-on-wood-soft"}>{on ? "✓ " : ""}{need} món: {text}{effect ? `; ${effect}` : ""}</li>;
}

/** Thẻ hiện khi rê vào ô trang bị: món, chỉ số cộng thêm, bộ và cộng hưởng đang có mấy món (Shan 23/12/2026, chuyển từ Tổng quan sang). */
function GearBrief({ slot, item, worn, wearer }: { slot: GearSlot; item: GearItem | undefined; worn: readonly GearItem[]; wearer: FighterConfig["element"] }) {
  if (!item) return <p className="px-2 py-1.5">{SLOT_NAME[slot]}: trống. Bấm để chọn đồ.</p>;
  const set = getGearSet(item.set);
  const sameSet = worn.filter((w) => w.set === item.set).length;
  const sameElement = worn.filter((w) => w.element === item.element).length;
  const resonance = ELEMENT_RESONANCE[item.element];
  return (
    <div className="flex w-[min(19rem,calc(100vw-2.5rem))] flex-col gap-2 p-2 text-left">
      <div>
        <p className={`font-serif text-base leading-snug font-bold ${TIER_CLASS[item.tier]}`}>{gearText(item)}</p>
        <p className="text-on-wood">{STAT_NAME[SLOT_STAT[item.slot]]} <b className="text-success tabular-nums">+{itemStat(item, wearer)}</b></p>
      </div>
      {set && (
        <div className="border-t border-frame-line-soft pt-1.5">
          <p className="flex items-center gap-1.5 font-semibold text-title-on-wood"><SetEmblem set={set.id} className="size-5 shrink-0" /> Bộ {set.name}, đang mặc {sameSet}/9</p>
          <ul><BonusLine need={6} have={sameSet} bonus={set.six} effect={gearSetEffectText(set.id, 6)} /><BonusLine need={9} have={sameSet} bonus={set.nine} effect={gearSetEffectText(set.id, 9)} /></ul>
        </div>
      )}
      <div className="border-t border-frame-line-soft pt-1.5">
        <p className="flex items-center gap-1.5 font-semibold text-title-on-wood"><ElementIcon element={item.element} className="size-5 shrink-0" /> Cộng hưởng {ELEMENT_NAME[item.element]}, đang mặc {sameElement}/9</p>
        <ul><BonusLine need={6} have={sameElement} bonus={resonance.six} /><BonusLine need={9} have={sameElement} bonus={resonance.nine} /></ul>
      </div>
      <p className="border-t border-frame-line-soft pt-1.5 text-caption text-on-wood-soft">Bấm vào ô để thay, tháo hoặc so sánh.</p>
    </div>
  );
}

export function GearSlotButton({
  slot,
  item,
  worn,
  element,
  profession,
  selected,
  onClick,
  size = "size-12 sm:size-14",
}: {
  slot: GearSlot;
  item: GearItem | undefined;
  /** Mọi món đang mặc, để đếm bộ và cộng hưởng trong thẻ thông tin. */
  worn: readonly GearItem[];
  element: FighterConfig["element"];
  profession: FighterConfig["profession"];
  selected: boolean;
  onClick: () => void;
  size?: string;
}) {
  return (
    <HoverCard
      onActivate={onClick}
      buttonProps={{ "aria-haspopup": "dialog" }}
      label={item ? `${SLOT_NAME[slot]}: ${gearText(item)}. Bấm để thay hoặc tháo` : `${SLOT_NAME[slot]}: trống. Bấm để chọn đồ`}
      content={<GearBrief slot={slot} item={item} worn={worn} wearer={element} />}
      className={`gear-slot relative flex items-center justify-center rounded-lg p-0.5 ${item ? "" : "is-empty"} ${selected ? "is-selected" : ""}`}
    >
      {item ? (
        <GearIcon
          slot={slot}
          element={item.element}
          tier={item.tier}
          set={item.set}
          profession={slot === "vuKhi" ? (item.profession ?? profession) : undefined}
          className={size}
        />
      ) : (
        <EmptySlotIcon slot={slot} className={size} />
      )}
      {!item && <PlusGlyph className="absolute right-1 bottom-1 size-3.5 text-[var(--on-wood-soft)]" />}
      {!!item?.enhance && (
        <span className="pointer-events-none absolute top-0.5 left-0.5 rounded-lg bg-black/70 px-1 text-[11px] leading-tight font-bold text-frame-gold-hi tabular-nums" aria-hidden>
          +{item.enhance}
        </span>
      )}
    </HoverCard>
  );
}

function Overview({
  profile,
  id,
  fighter,
  bare,
  busy,
  onAction,
  onOpen,
}: {
  profile: Profile;
  id: string;
  fighter: FighterConfig;
  bare: FighterConfig;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
  /** Mở hộp so sánh với tướng khác hoặc hộp giải nghĩa bảy chỉ số. */
  onOpen: (dialog: "compare" | "explain") => void;
}) {
  const base = id === MAIN_ID ? mainCharacter(fighter.element, fighter.profession) : companionById(id);
  const apt = base ? aptitudesOf(base) : null;
  const signature = characterSkills(fighter.profession, fighter.element, id).find((d) => d.slot === 4);
  return (
    <div className="flex flex-col gap-3 tab-land:gap-2">
      <LevelPanel key={id} profile={profile} id={id} busy={busy} onAction={onAction} />
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(9.75rem,auto)]">
        <StatRadar fighter={fighter}>
          <div className="mt-1 flex justify-center gap-2">
            <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => onOpen("compare")}>So sánh</Button>
            <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => onOpen("explain")}>Giải nghĩa</Button>
          </div>
        </StatRadar>
        <StatList fighter={fighter} bare={bare} />
      </div>
      {/* Đồ, bộ và cộng hưởng xem ở thẻ hiện khi rê vào ô trang bị; ở đây nói tướng này là người thế nào và chiêu làm nên họ. */}
      {apt && <p className="font-serif text-[15px] leading-relaxed text-title-on-wood italic">{heroSummary(apt)}</p>}
      {signature && (
        // Chỉ biểu tượng và tên; tác dụng đọc ở thẻ Kỹ năng (Shan 24/12/2026).
        <p className="flex items-center gap-2 text-sm tab-land:[@media(max-height:799px)]:hidden">
          <SkillIcon def={signature} className="size-8 shrink-0" />
          <span className="min-w-0">Chiêu làm nên tên tuổi: <b className="font-serif text-base text-title-on-wood">{signature.name}</b></span>
        </p>
      )}
    </div>
  );
}
