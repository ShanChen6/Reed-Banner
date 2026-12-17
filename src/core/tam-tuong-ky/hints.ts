// Gợi ý chế độ Thường (Design Freeze A-12, P-8; nhắm tướng theo L5-5, Shan duyệt 04/11/2026): chọn công thức ghép được
// ngay nằm trên đường tới tướng chưa tìm gần xong nhất. Mức 1 lộ nhóm của kết quả, mức 2 lộ một nguyên liệu; không bao
// giờ lộ đủ công thức hay thứ tự ô. Deterministic. Số lượt (2 mỗi ngày) và chặn ở chế độ Hạng do server giữ.
// Dấu “còn công thức chưa tìm” (L5-4) cũng ở đây.

import type { Catalog, DiscoveryState } from "./engine";
import { computeMetrics } from "./graph";
import type { NodeId, Recipe } from "./types";

export type HintLevel = 1 | 2;

/** Tướng mà gợi ý đang dẫn tới (Shan 17/12/2026: gợi ý phải có mục tiêu rõ): node tướng và số lần ghép còn thiếu. Giao
 *  diện chỉ nói nghề, hệ của tướng, không lộ tên. Không có khi gợi ý rơi về công thức nông nhất (không nhắm tướng nào). */
export interface HintAim {
  readonly heroId: NodeId;
  readonly stepsLeft: number;
}

/**
 * Gợi ý theo yếu tố người chơi chọn (Shan 17/12/2026): `pick` là yếu tố đã chọn; `known` khi yếu tố đó chỉ còn cách ghép
 * khác ra thứ đã có. Mức 1 lộ nhóm kết quả, mức 2 lộ nguyên liệu ghép cùng (`ingredientId`), không lộ nhóm.
 */
interface HintPick {
  readonly pick?: NodeId;
  readonly known?: true;
}

export type Hint =
  | ({ readonly level: 1; readonly hintGroup: string; readonly aim?: HintAim } & HintPick)
  | ({ readonly level: 2; readonly hintGroup: string; readonly ingredientId: NodeId; readonly aim?: HintAim } & HintPick);

/** Công thức chưa tìm mà hai nguyên liệu đã có trong sổ. */
export function makeableRecipes(catalog: Catalog, state: DiscoveryState): readonly Recipe[] {
  const known = new Set(state.discoveredNodeIds);
  const found = new Set(state.discoveredRecipeIds);
  return catalog.pack.recipes.filter((r) => !found.has(r.id) && known.has(r.first) && known.has(r.second));
}

/** Yếu tố đã mở còn là nguyên liệu của ít nhất một công thức chưa tìm (dấu trong Vạn Vật Lục; không nói cặp nào). */
export function openIngredients(catalog: Catalog, state: DiscoveryState): ReadonlySet<NodeId> {
  const known = new Set(state.discoveredNodeIds);
  const found = new Set(state.discoveredRecipeIds);
  const out = new Set<NodeId>();
  for (const r of catalog.pack.recipes) {
    if (found.has(r.id)) continue;
    for (const id of [r.first, r.second]) if (known.has(id)) out.add(id);
  }
  return out;
}

/** Cây công thức rẻ nhất (theo số lần ghép) dẫn tới `nodeId`, theo thứ tự ghép được. */
function treeOf(catalog: Catalog, nodeId: NodeId, metrics: ReturnType<typeof computeMetrics>): readonly Recipe[] {
  const best = new Map<NodeId, Recipe>();
  for (const r of catalog.pack.recipes) {
    const cost = (x: Recipe) => (metrics.get(x.first)?.minCombines ?? Infinity) + (metrics.get(x.second)?.minCombines ?? Infinity);
    const cur = best.get(r.result);
    if (!cur || cost(r) < cost(cur) || (cost(r) === cost(cur) && r.id < cur.id)) best.set(r.result, r);
  }
  const out: Recipe[] = [];
  const seen = new Set<NodeId>();
  const visit = (id: NodeId) => {
    const r = best.get(id);
    if (!r || seen.has(id)) return;
    seen.add(id);
    visit(r.first);
    visit(r.second);
    out.push(r);
  };
  visit(nodeId);
  return out;
}

/**
 * Số lần ghép còn thiếu tới tướng `heroId` theo cây rẻ nhất (cùng cách đếm với gợi ý), để dải mục tiêu tự trừ sau mỗi lần
 * ghép đúng hướng (Shan 17/12/2026). Tướng đã tìm hoặc không phải tướng thì null.
 */
export function heroStepsLeft(catalog: Catalog, state: DiscoveryState, heroId: NodeId): number | null {
  if (catalog.nodes.get(heroId)?.kind !== "character" || state.discoveredNodeIds.includes(heroId)) return null;
  const known = new Set(state.discoveredNodeIds);
  return treeOf(catalog, heroId, computeMetrics(catalog.pack)).filter((r) => !known.has(r.result)).length;
}

/** Công thức gợi ý: trên cây của tướng chưa tìm còn ít bước nhất; không có thì công thức nông nhất ghép được ngay. */
export function hintTarget(catalog: Catalog, state: DiscoveryState): Recipe | null {
  return hintPlan(catalog, state)?.recipe ?? null;
}

/** Công thức gợi ý kèm tướng đang nhắm (nếu có). */
function hintPlan(catalog: Catalog, state: DiscoveryState): { recipe: Recipe; aim?: HintAim } | null {
  const metrics = computeMetrics(catalog.pack);
  const known = new Set(state.discoveredNodeIds);
  const found = new Set(state.discoveredRecipeIds);
  const makeable = (r: Recipe) => !found.has(r.id) && !known.has(r.result) && known.has(r.first) && known.has(r.second);
  const heroes = catalog.pack.nodes.filter((n) => n.kind === "character" && !known.has(n.id)).map((n) => n.id);
  const candidates = heroes
    .map((h) => {
      const tree = treeOf(catalog, h, metrics);
      return { h, left: tree.filter((r) => !known.has(r.result)).length, next: tree.find(makeable) };
    })
    .filter((c) => c.next)
    .sort((x, y) => x.left - y.left || x.h.localeCompare(y.h));
  const best = candidates[0];
  if (best?.next) return { recipe: best.next, aim: { heroId: best.h, stepsLeft: best.left } };
  const shallow = [...makeableRecipes(catalog, state)].sort(
    (x, y) => (metrics.get(x.result)?.minCombines ?? Infinity) - (metrics.get(y.result)?.minCombines ?? Infinity) || x.id.localeCompare(y.id),
  )[0];
  return shallow ? { recipe: shallow } : null;
}

/** Băm chuỗi (FNV-1a) để bốc ngẫu nhiên mà vẫn tất định theo mã yêu cầu. */
function hashOf(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/**
 * Công thức chưa tìm có `pick` làm nguyên liệu và ghép được ngay. Ưu tiên công thức ra thứ chưa có (yếu tố mới, tướng);
 * chỉ khi hết loại đó mới tới cách ghép khác ra thứ đã có (Shan 17/12/2026).
 */
export function pickRecipes(catalog: Catalog, state: DiscoveryState, pick: NodeId): { readonly recipes: readonly Recipe[]; readonly known: boolean } {
  const known = new Set(state.discoveredNodeIds);
  if (!known.has(pick)) return { recipes: [], known: false };
  const open = makeableRecipes(catalog, state).filter((r) => r.first === pick || r.second === pick);
  const fresh = open.filter((r) => !known.has(r.result));
  return fresh.length > 0 ? { recipes: fresh, known: false } : { recipes: open, known: open.length > 0 };
}

/** Tướng chưa tìm gần xong nhất mà cây rẻ nhất có công thức `recipe` (để dải mục tiêu vẫn có hướng). */
function aimThrough(catalog: Catalog, state: DiscoveryState, recipe: Recipe): HintAim | undefined {
  const metrics = computeMetrics(catalog.pack);
  const known = new Set(state.discoveredNodeIds);
  let best: HintAim | undefined;
  for (const n of catalog.pack.nodes) {
    if (n.kind !== "character" || known.has(n.id)) continue;
    const tree = treeOf(catalog, n.id, metrics);
    if (!tree.some((r) => r.id === recipe.id)) continue;
    const left = tree.filter((r) => !known.has(r.result)).length;
    if (!best || left < best.stepsLeft || (left === best.stepsLeft && n.id < best.heroId)) best = { heroId: n.id, stepsLeft: left };
  }
  return best;
}

/** Gợi ý theo yếu tố đã chọn; bốc ngẫu nhiên (tất định theo `seed`) trong các công thức ưu tiên. Hết công thức thì null. */
export function hintForPick(catalog: Catalog, state: DiscoveryState, level: HintLevel, pick: NodeId, seed: string): Hint | null {
  const { recipes, known } = pickRecipes(catalog, state, pick);
  if (recipes.length === 0) return null;
  const sorted = [...recipes].sort((x, y) => x.id.localeCompare(y.id));
  const recipe = sorted[hashOf(seed) % sorted.length]!;
  const hintGroup = catalog.nodes.get(recipe.result)?.hintGroup ?? "khac";
  const aimed = aimThrough(catalog, state, recipe);
  const extra = { pick, ...(known ? { known: true as const } : {}), ...(aimed ? { aim: aimed } : {}) };
  if (level === 1) return { level: 1, hintGroup, ...extra };
  return { level: 2, hintGroup, ingredientId: recipe.first === pick ? recipe.second : recipe.first, ...extra };
}

export function hintFor(catalog: Catalog, state: DiscoveryState, level: HintLevel): Hint | null {
  const plan = hintPlan(catalog, state);
  if (!plan) return null;
  const target = plan.recipe;
  const aim = plan.aim ? { aim: plan.aim } : {};
  const hintGroup = catalog.nodes.get(target.result)?.hintGroup ?? "khac";
  if (level === 1) return { level: 1, hintGroup, ...aim };
  // Lộ nguyên liệu khó đoán hơn trong hai (nguyên tố dễ đoán hơn node trung gian), không nói ô nào.
  const ingredientId = catalog.nodes.get(target.second)?.kind === "element" ? target.first : target.second;
  return { level: 2, hintGroup, ingredientId, ...aim };
}
