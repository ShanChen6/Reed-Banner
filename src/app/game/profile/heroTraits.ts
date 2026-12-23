// Một câu tả tướng rút từ sáu tố chất của biểu đồ (Shan 23/12/2026): nêu điểm mạnh nhất, điểm yếu rõ nhất và việc hợp làm trong đội.

import type { Aptitude } from "@/core";

/** Thứ tự xét khi hai tố chất bằng điểm. */
const ORDER: readonly Aptitude[] = ["atk", "strike", "control", "sustain", "hp", "def"];
const STRONG: Record<Aptitude, string> = {
  hp: "máu dày",
  def: "thủ vững",
  sustain: "hồi phục tốt",
  control: "khống chế giỏi",
  strike: "sát chiêu mạnh",
  atk: "công cao",
};
const WEAK: Record<Aptitude, string> = {
  hp: "máu mỏng",
  def: "thủ yếu",
  sustain: "khó tự hồi phục",
  control: "ít khống chế",
  strike: "sát chiêu nhẹ",
  atk: "công thấp",
};
const JOB: Record<Aptitude, string> = {
  hp: "Hợp đứng chắn cho đồng đội",
  def: "Hợp đứng chắn cho đồng đội",
  sustain: "Hợp giữ máu cho cả đội",
  control: "Hợp khóa đối thủ mạnh nhất",
  strike: "Hợp tung chiêu dứt điểm",
  atk: "Hợp làm mũi đánh chính",
};
/** Tố chất thứ hai chỉ nêu khi cũng trên trung bình; điểm yếu chỉ nêu khi thấp hẳn. */
const SECOND_FROM = 55;
const WEAK_BELOW = 40;

export function heroSummary(apt: Readonly<Record<Aptitude, number>>): string {
  const ranked = [...ORDER].sort((a, b) => apt[b] - apt[a]);
  const [best, second] = ranked as [Aptitude, Aptitude];
  const weakest = ranked.at(-1)!;
  const good = apt[second] >= SECOND_FROM ? `${STRONG[best]}, ${STRONG[second]}` : STRONG[best];
  const weak = apt[weakest] < WEAK_BELOW ? ` nhưng ${WEAK[weakest]}` : "";
  // Người đánh mà mỏng thì nhắc cần người che.
  const cover = (best === "atk" || best === "strike") && Math.min(apt.hp, apt.def) < WEAK_BELOW ? ", cần đồng đội che" : "";
  return `${good.charAt(0).toUpperCase()}${good.slice(1)}${weak}. ${JOB[best]}${cover}.`;
}
