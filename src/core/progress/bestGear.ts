// Nút "Mặc đồ tốt nhất" (Shan 24/12/2026): chọn chín món mạnh nhất cho một nhân vật từ kho. Chỉ lấy món chưa ai dùng hoặc
// đang ở chính người này, không lấy đồ của người khác. Xem docs/04-equipment/trang-bi.md mục 7.

import type { Element, FighterConfig } from "../battle";
import { activeGearSet, equip, equippedItems, gearStats, GEAR_SLOTS, itemStat, type GearItem, type Loadout } from "../gear";
import { companionById } from "../roster";
import { isCharacter, loadoutOf, toSaved, wearerOf, type InventoryResult } from "./inventory";
import { buildCompanion, buildMain } from "./progress";
import { MAIN_ID, progressOf, type Profile } from "./profile";

/** Trọng số quy về Máu, theo bảng giá trị ở docs/03-characters/chi-so-nhan-vat.md: 10% Công bằng 12% Máu, 10% Thủ bằng 1% Máu. */
const WEIGHT = { maxHp: 1, atk: 1.2, def: 0.1 } as const;
/** Hiệu ứng trong trận của bộ, quy về phần Máu tương đương (đo bằng mô phỏng, trang-bi.md mục 3). */
const SET_WORTH = { 6: 0.03, 9: 0.09 } as const;

type Base = Pick<FighterConfig, "element" | "profession" | "maxHp" | "atk" | "def">;

/** Điểm mạnh của một bộ đồ trên người mặc: gồm chỉ số món, thưởng bộ, cộng hưởng và hiệu ứng bộ. Chỉ để so sánh. */
export function gearScore(base: Base, loadout: Loadout): number {
  const g = gearStats(loadout, base.element, base.profession);
  const set = activeGearSet(g.bonuses);
  let score = set ? SET_WORTH[set.pieces] : 0;
  for (const stat of ["maxHp", "atk", "def"] as const) score += WEIGHT[stat] * Math.log((base[stat] + g.flat[stat]) * (1 + g.percent[stat]));
  return score;
}

/** Mỗi ô chỉ cần món có chỉ số cao nhất của từng cặp (bộ, hệ); món đang mặc thắng khi bằng nhau. */
function shortlist(items: readonly GearItem[], wearer: Element, worn: ReadonlySet<string>): GearItem[] {
  const best = new Map<string, GearItem>();
  for (const it of items) {
    const key = `${it.set}:${it.element}`;
    const cur = best.get(key);
    const gain = cur ? itemStat(it, wearer) - itemStat(cur, wearer) : 1;
    if (gain > 0 || (gain === 0 && worn.has(it.id) && !worn.has(cur!.id))) best.set(key, it);
  }
  return [...best.values()];
}

/**
 * Bộ đồ tốt nhất tìm được. Bắt đầu từ đồ đang mặc, từ món mạnh nhất từng ô, và từ mỗi bộ, mỗi hệ, mỗi cặp bộ cùng hệ; rồi đổi
 * từng món tới khi không tăng được nữa. Đồ mới chỉ thay khi hơn hẳn đồ đang mặc.
 */
export function bestLoadout(base: Base, current: Loadout, available: readonly GearItem[]): Loadout {
  const worn = new Set(equippedItems(current, base.profession).map((it) => it.id));
  const slots = GEAR_SLOTS.map((slot) =>
    shortlist(available.filter((it) => it.slot === slot && (slot !== "vuKhi" || it.profession === base.profession)), base.element, worn),
  );
  const put = (loadout: Loadout, item: GearItem): Loadout => {
    const r = equip(loadout, item);
    return r.ok ? r.loadout : loadout;
  };
  const start = (prefer: (it: GearItem) => number): Loadout =>
    slots.reduce((loadout, items) => {
      const top = [...items].sort((a, b) => prefer(b) - prefer(a) || itemStat(b, base.element) - itemStat(a, base.element))[0];
      return top ? put(loadout, top) : loadout;
    }, current);
  const all = slots.flat();
  const sets = [...new Set(all.map((it) => it.set))];
  const elements = [...new Set(all.map((it) => it.element))];
  const starts = [
    current,
    start(() => 0),
    ...sets.map((set) => start((it) => Number(it.set === set))),
    ...elements.map((element) => start((it) => Number(it.element === element))),
    ...sets.flatMap((set) => elements.map((element) => start((it) => 2 * Number(it.set === set) + Number(it.element === element)))),
  ];
  const EPSILON = 1e-9;
  let best = current;
  let bestScore = gearScore(base, current);
  for (let loadout of starts) {
    let score = gearScore(base, loadout);
    for (let improved = true; improved; ) {
      improved = false;
      for (const item of all) {
        const next = put(loadout, item);
        const s = gearScore(base, next);
        if (s > score + EPSILON) {
          loadout = next;
          score = s;
          improved = true;
        }
      }
    }
    if (score > bestScore + EPSILON) {
      best = loadout;
      bestScore = score;
    }
  }
  return best;
}

/** Các món sẽ đổi khi bấm "Mặc đồ tốt nhất": rỗng nghĩa là đang mặc tốt nhất rồi. */
export function bestGearChanges(profile: Profile, character: string): GearItem[] {
  const base = bareConfig(profile, character);
  if (!base) return [];
  const current = loadoutOf(profile, character);
  const worn = new Set(equippedItems(current, base.profession).map((it) => it.id));
  return equippedItems(bestLoadout(base, current, availableGear(profile, character)), base.profession).filter((it) => !worn.has(it.id));
}

export function equipBest(profile: Profile, character: string): InventoryResult {
  const base = isCharacter(profile, character) ? bareConfig(profile, character) : null;
  if (!base) return { ok: false, error: "notOwned" };
  const next = bestLoadout(base, loadoutOf(profile, character), availableGear(profile, character));
  return { ok: true, profile: { ...profile, loadouts: { ...profile.loadouts, [character]: toSaved(next) } } };
}

function availableGear(profile: Profile, character: string): GearItem[] {
  return profile.bag.filter((it) => (wearerOf(profile, it.id) ?? character) === character);
}

function bareConfig(profile: Profile, character: string): FighterConfig | null {
  if (character === MAIN_ID) return buildMain(profile.main, profile.element, profile.profession);
  const base = companionById(character);
  return base ? buildCompanion(base, progressOf(profile, character)) : null;
}

