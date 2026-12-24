// Bảng ngắn một tướng trong thẻ nổi: thế trận sảnh Giao Tranh (Shan 23/12/2026: xem được phó tướng trước khi đánh) và Cửa Hàng
// (tướng cùng nghề nay khác chỉ số nên phải xem được trước khi mua, 24/12/2026).

import { SKILLS, type FighterConfig } from "@/core";
import { ElementIcon, ProfessionIcon } from "../art/icons";
import { PassiveIcon } from "../art/passives";
import { Portrait } from "../art/portraits";
import { SkillIcon } from "../art/skills";
import { extraRows, PROFESSION_NAME, ELEMENT_NAME } from "./labels";
import { fighterPassives, passiveDef } from "./SkillDetails";

/** Bảng ngắn một tướng: bảy chỉ số, sáu chiêu và bốn bị động. */
export default function FighterBrief({ fighter: f }: { fighter: FighterConfig }) {
  const skills = (f.skills ?? []).map((id) => SKILLS[id]).filter((d) => d !== undefined);
  return (
    <div className="flex w-[min(24rem,calc(100vw-2.5rem))] flex-col gap-2 p-2 text-left">
      <div className="flex items-center gap-3">
        <Portrait id={f.id} element={f.element} profession={f.profession} level={f.level} className="size-12 shrink-0" />
        <div className="min-w-0">
          <p className="truncate font-serif text-base font-bold text-title-on-wood">{f.name}</p>
          <p className="flex items-center gap-1 text-caption text-on-wood-soft">
            {f.level !== undefined && <>Cấp {f.level},</>} <ProfessionIcon profession={f.profession} className="size-4" /> {PROFESSION_NAME[f.profession]}, <ElementIcon element={f.element} className="size-4" /> {ELEMENT_NAME[f.element]}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-1.5 text-center">
        {([["Máu", f.maxHp], ["Công", f.atk], ["Thủ", f.def]] as const).map(([label, value]) => (
          <div key={label} className="rounded-lg bg-wood-inset px-2 py-1">
            <dt className="text-caption text-on-wood-soft">{label}</dt>
            <dd className="font-bold tabular-nums">{Math.round(value)}</dd>
          </div>
        ))}
      </dl>
      {extraRows(f).length > 0 && (
        <p className="text-center text-caption text-on-wood-soft">{extraRows(f).map((r) => `${r.name} ${r.text}`).join(", ")}</p>
      )}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-frame-line-soft pt-2">
        {skills.map((def) => (
          <li key={def.id} className="flex min-w-0 items-center gap-1.5"><SkillIcon def={def} className="size-7 shrink-0" /><span className="truncate">{def.name}</span></li>
        ))}
        {fighterPassives(f, f.comboPassive).map(({ passive }) => (
          <li key={passive.id} className="flex min-w-0 items-center gap-1.5 text-on-wood-soft"><PassiveIcon id={passive.id} name={passiveDef(passive).name} className="size-7 shrink-0" /><span className="truncate">{passiveDef(passive).name}</span></li>
        ))}
      </ul>
    </div>
  );
}
