import { getGearSet, type BattleEvent } from "@/core";
import { FLOAT_STAGGER_MS, type Float } from "./FighterCard";
import { EFFECT_NAME } from "./labels";

/** Một số bay lên trong bao lâu (ms), khớp hoạt ảnh `.float-num`. */
const FLOAT_MS = 1100;

/** Số máu, khiên, hồi, chữ Kháng và tên bộ trang bị vừa kích hoạt bay lên từ thẻ nhân vật cho một nhóm sự kiện; số cùng thẻ nối đuôi nhau theo `order`. */
export function floatsFor(events: readonly BattleEvent[], nextId: () => number): Float[] {
  const order = new Map<string, number>();
  return events.flatMap((e): Float[] => {
    if (e.type !== "damage" && e.type !== "heal" && e.type !== "resist" && e.type !== "gearSet") return [];
    const items: [string, Float["tone"]][] = [];
    if (e.type === "resist") {
      items.push([`Kháng ${EFFECT_NAME[e.effect]}`, "resist"]);
    } else if (e.type === "gearSet") {
      items.push([`Bộ ${getGearSet(e.set)?.name ?? e.set}`, "resist"]);
    } else if (e.type === "heal") {
      if (e.amount > 0) items.push([`+${e.amount}`, "heal"]);
    } else {
      if (e.absorbed > 0) items.push([`${e.absorbed}`, "shield"]);
      if (e.amount > 0) items.push([`-${e.amount}`, "damage"]);
    }
    return items.map(([text, tone]) => {
      const key = `${e.side}:${e.fighter}`;
      const n = order.get(key) ?? 0;
      order.set(key, n + 1);
      return { id: nextId(), side: e.side, fighter: e.fighter, text, tone, order: n };
    });
  });
}

/** Thời gian (ms) để mọi số trong nhóm bay xong. */
export const floatsDuration = (floats: readonly Float[]): number =>
  floats.length === 0 ? 0 : FLOAT_MS + Math.max(...floats.map((f) => f.order)) * FLOAT_STAGGER_MS + 100;
