// Tố chất của nhân vật cho biểu đồ mạng nhện ở Doanh Trại (Shan 23/12/2026). Chỉ là cách nhìn lại số liệu đã có: máu, công,
// thủ gốc và bộ kỹ năng; không phải chỉ số mới, không vào trận nên không ảnh hưởng cân bằng.

import { characterSkills, type SkillDef, type SkillStep } from "../battle/skills";
import type { Element } from "../battle/elements";
import type { Profession } from "../battle/rules";
import type { FighterConfig } from "../battle/state";
import { PLAYABLE_COMPANIONS } from "./roster";

export const APTITUDES = ["hp", "atk", "def", "strike", "sustain", "control"] as const;
export type Aptitude = (typeof APTITUDES)[number];
type Raw = Readonly<Record<Aptitude, number>>;

/** Một bước đánh hay đỡ cho nhiều người thì đáng giá hơn, nhưng không bằng nhân đủ ba. */
const MANY = 2;

function stepWorth(step: SkillStep, def: SkillDef): { strike: number; sustain: number; control: number } {
  const none = { strike: 0, sustain: 0, control: 0 };
  const targetsMany = def.target === "allEnemies" || def.target === "team";
  const to = "to" in step ? step.to : "targets";
  const spread = to === "team" || to === "enemies" || (to === "targets" && targetsMany) ? MANY : 1;
  switch (step.type) {
    case "damage":
      return { ...none, strike: step.atk * spread, sustain: (step.lifesteal ?? 0) * step.atk * 0.1 };
    case "heal":
      return { ...none, sustain: step.ratio * spread };
    case "cleanse":
      return { ...none, sustain: 0.08 * spread };
    case "dispel":
      return { ...none, control: 0.6 * spread };
    case "energy":
      return step.amount < 0 ? { ...none, control: (-step.amount / 20) * spread } : none;
    case "effect": {
      const turns = Math.min(3, step.turns ?? 2);
      const chance = step.chance ?? 1;
      switch (step.effect) {
        case "burn":
        case "poison":
          return { ...none, strike: (step.ofAtk ? step.value : 0.3) * turns * spread * chance };
        case "shield":
          return { ...none, sustain: (step.ofMaxHp ? step.value : 0.15) * spread * chance };
        case "regen":
          return { ...none, sustain: (step.value < 1 ? step.value * turns : 0.15) * spread * chance };
        case "defUp":
        case "reflect":
          return { ...none, sustain: step.value * 0.4 * spread * chance };
        case "freeze":
          return { ...none, control: 2 * turns * spread * chance };
        case "silence":
          return { ...none, control: 1.4 * turns * spread * chance };
        case "atkDown":
        case "defDown":
          return { ...none, control: 2 * step.value * turns * spread * chance };
        case "taunt":
          return { ...none, control: 0.6 * turns * spread * chance };
        default:
          return none;
      }
    }
    default:
      return none;
  }
}

type Subject = Pick<FighterConfig, "id" | "maxHp" | "atk" | "def"> & { readonly element: Element; readonly profession: Profession };

function rawOf(f: Subject): Raw {
  const sum = { strike: 0, sustain: 0, control: 0 };
  for (const def of characterSkills(f.profession, f.element, f.id))
    for (const step of def.steps) {
      const w = stepWorth(step, def);
      // Tính trên cùng một lượng năng lượng để chiêu đắt không tự thành mạnh hơn.
      const share = 30 / Math.max(15, def.cost);
      sum.strike += w.strike * share;
      sum.sustain += w.sustain * share;
      sum.control += w.control * share;
    }
  return { hp: f.maxHp, atk: f.atk, def: f.def, ...sum };
}

let ranges: Readonly<Record<Aptitude, readonly [number, number]>> | null = null;

function rosterRanges() {
  if (ranges) return ranges;
  const all = PLAYABLE_COMPANIONS.map((c) => rawOf(c as Subject));
  ranges = Object.fromEntries(APTITUDES.map((k) => [k, [Math.min(...all.map((r) => r[k])), Math.max(...all.map((r) => r[k]))]])) as unknown as NonNullable<typeof ranges>;
  return ranges;
}

/** Sáu tố chất từ 20 tới 100, so với mọi tướng trong game: thấp nhất là 20, cao nhất là 100. `base` là chỉ số gốc cấp 1. */
export function aptitudesOf(base: Subject): Readonly<Record<Aptitude, number>> {
  const raw = rawOf(base);
  const range = rosterRanges();
  return Object.fromEntries(
    APTITUDES.map((k) => {
      const [lo, hi] = range[k];
      const part = hi > lo ? (raw[k] - lo) / (hi - lo) : 0.5;
      return [k, Math.round(20 + 80 * Math.min(1, Math.max(0, part)))];
    }),
  ) as Record<Aptitude, number>;
}
