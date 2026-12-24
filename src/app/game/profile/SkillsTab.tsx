"use client";

// Thẻ Kỹ năng ở Doanh Trại (Shan 24/12/2026: "vẫn hơi rườm rà"): sáu chiêu chủ động và bốn bị động là ô biểu tượng, bấm ô nào
// thì chỉ mở một thẻ bên dưới, có nút nâng. Luật chung của kỹ năng đọc ở Hướng dẫn và trang Hợp Kích.

import { useState } from "react";
import {
  characterSkills,
  MAIN_SLOT_UNLOCK,
  mainSlotKey,
  PROFESSION_COMBO,
  progressOf,
  scaleSkill,
  SKILL_MAX_LEVEL,
  skillComboOpeners,
  upgradeCost,
  type FighterConfig,
  type Profile,
  type ProfileAction,
  type SkillDef,
} from "@/core";
import { PassiveIcon } from "../art/passives";
import { SkillIcon } from "../art/skills";
import { SKILL_TARGET_NAME, skillLevelTable, skillSourceName, skillStepTexts } from "../battle/labels";
import { fighterPassives, passiveAtTurnEnd, passiveDef, passiveKind, passiveSource, SIGNAL_NAME, SOURCE_NAME, type PassiveRef } from "../battle/SkillDetails";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const CELL = "flex min-h-11 w-full items-center rounded-lg border p-1";
const cellTone = (on: boolean) => (on ? "border-frame-gold-hi bg-wood-hi" : "border-frame-line-soft bg-wood-inset");

export default function SkillsTab({ profile, id, fighter, busy, onAction }: {
  profile: Profile;
  id: string;
  fighter: FighterConfig;
  busy: boolean;
  onAction: (a: ProfileAction) => Promise<string | null>;
}) {
  const [picked, setPicked] = useState(0);
  const p = progressOf(profile, id);
  const defs = characterSkills(fighter.profession, fighter.element, id);
  const passives = fighterPassives(fighter, fighter.comboPassive ?? PROFESSION_COMBO[fighter.profession]);
  const levelOf = (d: SkillDef) => p.skillLevels[mainSlotKey(d.slot!)] ?? 1;
  const unlockOf = (d: SkillDef) => MAIN_SLOT_UNLOCK[d.slot!]!;
  const active = defs[picked];
  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-caption font-semibold tracking-[0.12em] text-frame-gold uppercase">Chủ động</h3>
        <span className="barracks-pill">Điểm kỹ năng: {p.skillPoints}</span>
      </div>
      <ul aria-label="Chiêu chủ động" className="grid grid-cols-6 gap-1.5">
        {defs.map((d, i) => {
          const locked = p.level < unlockOf(d);
          const cost = upgradeCost(levelOf(d));
          const canUp = !locked && cost !== null && p.skillPoints >= cost;
          return (
            <li key={d.id}>
              <button type="button" aria-pressed={picked === i} aria-label={`${d.name}, ${locked ? `mở ở cấp ${unlockOf(d)}` : `cấp ${levelOf(d)}`}${canUp ? ", nâng được" : ""}`} title={d.name} onClick={() => setPicked(i)}
                className={`${CELL} relative flex-col gap-0.5 ${cellTone(picked === i)}`}>
                <SkillIcon def={d} className={`size-10 ${locked ? "opacity-50 grayscale" : ""}`} />
                <span className="text-caption leading-tight whitespace-nowrap">{locked ? <span className="text-on-wood-soft">Mở {unlockOf(d)}</span> : `Cấp ${levelOf(d)}`}</span>
                {canUp && <span aria-hidden className="absolute top-0.5 right-0.5 flex size-4 items-center justify-center rounded-full bg-frame-gold-hi text-[11px] leading-none font-bold text-ink">+</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <h3 className="text-caption font-semibold tracking-[0.12em] text-frame-gold uppercase">Bị động</h3>
      <ul aria-label="Bị động" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {passives.map(({ passive }, i) => {
          const at = defs.length + i;
          return (
            <li key={passive.id}>
              <button type="button" aria-pressed={picked === at} aria-label={passiveDef(passive).name} title={passiveDef(passive).name} onClick={() => setPicked(at)} className={`${CELL} h-full gap-1 text-left ${cellTone(picked === at)}`}>
                <PassiveIcon id={passive.id} name={passiveDef(passive).name} className="size-7 shrink-0" />
                <span className="min-w-0 text-caption leading-tight">{passiveKind(passive)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="barracks-inset rounded-lg p-3">
        {active ? (
          <ActiveDetail
            def={active}
            level={levelOf(active)}
            unlock={p.level < unlockOf(active) ? unlockOf(active) : null}
            atk={fighter.atk}
            points={p.skillPoints}
            busy={busy}
            onUp={() => void onAction({ type: "upgrade", character: id, key: mainSlotKey(active.slot!) })}
          />
        ) : (
          <PassiveDetail passive={passives[picked - defs.length]!.passive} />
        )}
      </div>
    </div>
  );
}

function Head({ icon, name, note }: { icon: React.ReactNode; name: string; note: string }) {
  return (
    <div className="flex items-center gap-3">
      {icon}
      <div className="min-w-0">
        <h4 className="font-serif text-base leading-snug font-bold text-title-on-wood">{name}</h4>
        <p className="text-on-wood-soft">{note}</p>
      </div>
    </div>
  );
}

/** Một chiêu chủ động: tên, năng lượng, tác dụng ở cấp đang có, cấp kế tăng gì và nút nâng. */
function ActiveDetail({ def, level, unlock, atk, points, busy, onUp }: {
  def: SkillDef;
  level: number;
  /** Cấp tướng mở chiêu, null khi đã mở. */
  unlock: number | null;
  atk: number;
  points: number;
  busy: boolean;
  onUp: () => void;
}) {
  const scaled = scaleSkill(def, level);
  const signals = skillComboOpeners(def);
  const cost = upgradeCost(level);
  // Cấp kế tăng gì: so từng hàng của bảng cấp giữa cấp này và cấp sau.
  const gains = cost === null ? [] : skillLevelTable(def)
    .filter((r) => r.values[level - 1] !== r.values[level])
    .map((r) => `${r.label.replace(/ \(.*\)$/, "")} ${r.values[level - 1]} lên ${r.values[level]}`);
  return (
    <div className="flex flex-col gap-2">
      <Head icon={<SkillIcon def={def} className="size-12 shrink-0" />} name={def.name} note={`${skillSourceName(def)}, ${scaled.cost} năng lượng`} />
      <p className="leading-snug"><span className="font-semibold">{cap(SKILL_TARGET_NAME[def.target])}:</span> {skillStepTexts(scaled, atk).join(", ")}</p>
      {signals.length > 0 && <p className="text-caption text-on-wood-soft">Mở phối hợp: {signals.map((k) => SIGNAL_NAME[k]).join(", ")}</p>}
      <div className="flex items-center gap-3 border-t border-frame-line-soft pt-2">
        <div className="min-w-0 flex-1">
          <p className="text-frame-gold tabular-nums" aria-label={`Cấp kỹ năng ${level}/${SKILL_MAX_LEVEL}`}>{"★".repeat(level)}<span className="text-ash">{"★".repeat(SKILL_MAX_LEVEL - level)}</span></p>
          {!unlock && gains.length > 0 && <p className="text-caption leading-snug text-on-wood-soft">{cap(gains.join(", "))}</p>}
        </div>
        {unlock ? (
          <span className="text-on-wood-soft">Mở ở cấp {unlock}</span>
        ) : cost === null ? (
          <span className="text-on-wood-soft">Tối đa</span>
        ) : (
          <button type="button" disabled={busy || points < cost} onClick={onUp} aria-label={`Nâng ${def.name} lên cấp ${level + 1}, tốn ${cost} điểm`}
            className="barracks-btn is-action min-h-9 pointer-coarse:min-h-11 rounded-lg px-4 whitespace-nowrap disabled:opacity-45">
            Nâng, {cost} điểm
          </button>
        )}
      </div>
    </div>
  );
}

function PassiveDetail({ passive }: { passive: PassiveRef }) {
  const d = passiveDef(passive);
  const when = passiveAtTurnEnd(passive) ? "cuối lượt" : `khi ${SOURCE_NAME[passiveSource(passive)]} ${d.triggers.map((t) => SIGNAL_NAME[t].toLowerCase()).join(" hoặc ")}`;
  return (
    <div className="flex flex-col gap-2">
      <Head icon={<PassiveIcon id={passive.id} name={d.name} className="size-12 shrink-0" />} name={d.name} note={`${passiveKind(passive)}, ${when}`} />
      <p className="leading-snug">{d.description}</p>
    </div>
  );
}
