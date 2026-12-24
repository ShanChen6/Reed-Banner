// Bảy chỉ số của một tướng ở Doanh Trại (Shan 24/12/2026: xem được nhiều chỉ số hơn): bảng gọn cạnh biểu đồ ở thẻ Tổng quan
// và hộp Giải nghĩa. Mọi số lấy từ cấu hình vào trận, ở đây không có công thức riêng.

import { defenseMultiplier, EXTRA_STATS, type ExtraStat, type FighterConfig } from "@/core";
import { EXTRA_NAME, extraText } from "../battle/labels";

const percent = (v: number) => `${Math.round(v * 100)}%`;
/** Phần sát thương mà Thủ này chặn được. */
const blocked = (def: number) => percent(1 - defenseMultiplier(def));

const MAIN_ROWS = [["maxHp", "Máu"], ["atk", "Công"], ["def", "Thủ"]] as const;

export function StatList({ fighter, bare }: { fighter: FighterConfig; bare: FighterConfig }) {
  return (
    <dl className="barracks-inset grid grid-cols-2 content-center gap-x-4 rounded-lg px-3 py-1.5 sm:grid-cols-1">
      {MAIN_ROWS.map(([key, name]) => (
        <Row key={key} name={name}>
          {fighter[key] > bare[key] && <span className="mr-1.5 text-sm font-semibold text-success">+{fighter[key] - bare[key]}</span>}
          {fighter[key]}
        </Row>
      ))}
      {EXTRA_STATS.map((id) => (
        <Row key={id} name={EXTRA_NAME[id]} none={!fighter.extras?.[id]}>{extraText(id, fighter)}</Row>
      ))}
    </dl>
  );
}

function Row({ name, none = false, children }: { name: string; none?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex min-h-7 items-center justify-between gap-2">
      <dt className="min-w-0 text-sm sm:whitespace-nowrap text-[var(--on-wood-soft)]">{name}</dt>
      <dd className={`font-serif text-base font-bold whitespace-nowrap tabular-nums ${none ? "text-[var(--on-wood-soft)] opacity-60" : "text-title-on-wood"}`}>{children}</dd>
    </div>
  );
}

const EXTRA_MEANING: Record<ExtraStat, (v: number) => string> = {
  pierce: (v) => (v > 0 ? `Mỗi đòn bỏ qua ${percent(v)} Thủ của đối thủ.` : "Đòn đánh chịu đủ Thủ của đối thủ."),
  lifesteal: (v) => (v > 0 ? `Gây 100 sát thương thì hồi ${Math.round(v * 100)} máu.` : "Đánh không hồi máu, trừ chiêu có ghi hút máu."),
  healing: (v) => (v > 0 ? `Máu hồi cho mình và đồng đội tăng thêm ${percent(v)}.` : "Hồi máu đúng mức ghi ở chiêu."),
  tenacity: (v) => (v > 0 ? `${percent(v)} khả năng gạt được Đóng băng hoặc Câm lặng.` : "Luôn dính Đóng băng và Câm lặng."),
};

/** Hộp Giải nghĩa: mỗi chỉ số một dòng, nói nó đến từ đâu và làm gì trong trận. */
export function StatExplained({ fighter, bare }: { fighter: FighterConfig; bare: FighterConfig }) {
  const source = (key: "maxHp" | "atk" | "def") =>
    fighter[key] > bare[key] ? `Gốc ${bare[key]}, trang bị thêm ${fighter[key] - bare[key]}.` : `Gốc ${bare[key]}, trang bị chưa cộng thêm.`;
  const rows: readonly { readonly name: string; readonly value: string; readonly text: string }[] = [
    { name: "Máu", value: String(fighter.maxHp), text: source("maxHp") },
    { name: "Công", value: String(fighter.atk), text: source("atk") },
    { name: "Thủ", value: String(fighter.def), text: `${source("def")} Chặn ${blocked(fighter.def)} sát thương nhận vào.` },
    ...EXTRA_STATS.map((id) => ({ name: EXTRA_NAME[id], value: extraText(id, fighter), text: EXTRA_MEANING[id](fighter.extras?.[id] ?? 0) })),
  ];
  return (
    <dl aria-label="Chỉ số" className="flex flex-col">
      {rows.map((r) => (
        <div key={r.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-t border-[var(--frame-line-soft)] py-1.5 first:border-t-0">
          <dt className="font-semibold text-on-wood">{r.name}</dt>
          <dd className="row-span-2 font-serif text-lg font-bold text-title-on-wood tabular-nums">{r.value}</dd>
          <dd className="text-sm leading-snug text-[var(--on-wood-soft)]">{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}
