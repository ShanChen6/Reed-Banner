"use client";

import { useState } from "react";
import { type Element, ELEMENTS, elementRelation, characterSkills, PROFESSIONS, type Profession, PASSIVES, PROFESSION_COMBO, COMBO_PASSIVES, CHASE_PASSIVES, chasePassives } from "@/core";
import { chaseTriggerText, comboTriggerText, ELEMENT_NAME, PROFESSION_NAME, passiveText, rageTriggerText } from "../game/battle/labels";
import { ELEMENT_COLOR, ElementIcon, ProfessionIcon } from "../game/art/icons";
import { Portrait } from "../game/art/portraits";
import { PassiveIcon, ragePassiveId } from "../game/art/passives";
import { SkillIcon } from "../game/art/skills";
import SkillInfo from "../game/battle/SkillInfo";
import { passiveKind } from "../game/battle/SkillDetails";
import { ELEMENT_TRAIT } from "./data";

function related(e: Element, test: (other: Element) => boolean) {
  return ELEMENTS.filter((o) => o !== e && test(o));
}

/** Điều kiện kích hoạt của một bị động, thu gọn mặc định để khối giới thiệu không dài quá. */
function Trigger({ lines }: { lines: readonly string[] }) {
  return (
    <details className="mt-1 border-l-2 border-frame-gold/40 pl-2 text-xs text-on-wood-soft">
      <summary className="cursor-pointer text-caption tracking-wider text-[var(--primary)]/80 uppercase pointer-coarse:py-2">Điều kiện kích hoạt</summary>
      <ul className="list-disc space-y-0.5 pl-4">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </details>
  );
}

/** Chọn một nguyên tố để xem Đinh Bộ Lĩnh đổi hệ: chân dung, bị động, 6 kỹ năng và quan hệ khắc chế. */
export default function ElementPicker() {
  const [element, setElement] = useState<Element>("moc");
  const [profession, setProfession] = useState<Profession>("tuongSi");
  const [slot, setSlot] = useState(1);
  const skills = characterSkills(profession, element);
  const skill = skills.find((s) => s.slot === slot) ?? skills[0]!;
  const combo = COMBO_PASSIVES[PROFESSION_COMBO[profession]];
  const chase = chasePassives({ profession, element });
  const trait = ELEMENT_TRAIT[element];
  const counters = related(element, (o) => elementRelation(element, o) === "counter");
  const counteredBy = related(element, (o) => elementRelation(o, element) === "counter");
  const feeds = related(element, (o) => elementRelation(element, o) === "generate");

  return (
    <div className="space-y-5">
      {/* Nghề và hệ cùng một kiểu chip có icon (Shan 20/11/2026). */}
      <div role="tablist" aria-label="Chọn nghề" className="flex gap-2 max-sm:-mx-3 max-sm:overflow-x-auto max-sm:px-3 max-sm:pb-1 max-sm:[scrollbar-width:none] max-sm:[&>*]:shrink-0 sm:flex-wrap sm:justify-center">
        {PROFESSIONS.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={p === profession}
            onClick={() => setProfession(p)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition pointer-coarse:min-h-11 ${
              p === profession
                ? "border-frame-gold bg-[var(--primary)]/15 text-title-on-wood"
                : "border-frame-line-soft text-on-wood-soft hover:border-frame-line"
            }`}
          >
            <ProfessionIcon profession={p} className="size-5" />
            {PROFESSION_NAME[p]}
          </button>
        ))}
      </div>
      <div role="tablist" aria-label="Chọn nguyên tố" className="flex gap-2 max-sm:-mx-3 max-sm:overflow-x-auto max-sm:px-3 max-sm:pb-1 max-sm:[scrollbar-width:none] max-sm:[&>*]:shrink-0 sm:flex-wrap sm:justify-center">
        {ELEMENTS.map((e) => (
          <button
            key={e}
            type="button"
            role="tab"
            aria-selected={e === element}
            onClick={() => setElement(e)}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
              e === element
                ? "border-frame-gold bg-[var(--primary)]/15 text-title-on-wood"
                : "border-frame-line-soft text-on-wood-soft hover:border-frame-line"
            }`}
          >
            <ElementIcon element={e} className="size-5" />
            {ELEMENT_NAME[e]}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        className="grid gap-4 fx-panel rounded-xl p-3 sm:gap-6 sm:p-5 md:grid-cols-[auto_1fr] md:p-7"
        style={{ boxShadow: `inset 0 0 0 1px ${ELEMENT_COLOR[element]}33, 0 0 60px -20px ${ELEMENT_COLOR[element]}` }}
      >
        <div className="flex items-center gap-3 sm:flex-col sm:gap-2 sm:text-center">
          <Portrait id="dinhBoLinh" element={element} profession={profession} className="size-16 shrink-0 sm:size-36 md:size-44" />
          <div className="sm:contents">
            <p className="font-serif text-xl font-bold">Đinh Bộ Lĩnh</p>
            <p className="text-sm text-on-wood-soft">Hệ {ELEMENT_NAME[element]}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="font-serif text-2xl font-bold" style={{ color: ELEMENT_COLOR[element] }}>
              {trait.role}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {trait.tags.map((t) => (
                <span key={t} className="rounded-full bg-wood-hi px-2.5 py-0.5 text-xs text-on-wood-soft">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2 text-sm">
            {[
              ["Khắc", counters],
              ["Bị khắc bởi", counteredBy],
              ["Sinh ra", feeds],
            ].map(([label, list]) => (
              <div key={label as string} className="rounded-lg bg-wood-inset px-2 py-2 sm:px-3">
                <dt className="text-kicker text-on-wood-soft">{label as string}</dt>
                <dd className="mt-1 flex flex-wrap items-center gap-2">
                  {(list as Element[]).length === 0
                    ? "—"
                    : (list as Element[]).map((o) => (
                        <span key={o} className="flex items-center gap-1">
                          <ElementIcon element={o} className="size-4" />
                          {ELEMENT_NAME[o]}
                        </span>
                      ))}
                </dd>
              </div>
            ))}
          </dl>

          <div className="rounded-lg border border-frame-gold/40 bg-[var(--primary)]/5 px-3 py-2 text-sm">
            <span className="text-xs uppercase tracking-wider text-[var(--primary)]">Bị động khi đầy Nộ</span>
            <div className="mt-1 flex items-start gap-3">
              <PassiveIcon id={ragePassiveId(element)} name={PASSIVES[element].name} className="size-12" />
              <div>
                <p className="font-semibold">{PASSIVES[element].name}</p>
                <p className="mt-0.5 text-on-wood-soft">{passiveText(element)}</p>
              </div>
            </div>
            <Trigger lines={rageTriggerText()} />
          </div>

          <div>
            <p className="mb-2 text-kicker text-on-wood-soft">Sáu kỹ năng chủ động, chạm để xem chi tiết</p>
            <ul role="tablist" aria-label="Chọn kỹ năng" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {skills.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={s.id === skill.id}
                    onClick={() => setSlot(s.slot!)}
                    className={`flex w-full items-center gap-2 rounded-lg p-2 text-left text-xs transition ${
                      s.id === skill.id ? "bg-[var(--primary)]/15 ring-1 ring-[var(--primary)]/60" : "bg-wood-inset hover:bg-wood-hi"
                    }`}
                  >
                    <SkillIcon def={s} className="size-9 shrink-0" />
                    <span className="leading-tight">
                      <span className="block font-semibold text-on-wood">{s.name}</span>
                      <span className="text-on-wood-soft/80">{s.cost} năng lượng</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div role="tabpanel" className="mt-2 rounded-lg bg-wood-inset p-3">
              <SkillInfo def={skill} />
            </div>
          </div>

          <div className="text-sm">
            <p className="mb-2 text-kicker text-on-wood-soft">Bốn bị động phối hợp</p>
            <ul className="space-y-2 text-on-wood-soft">
              <li className="flex gap-2">
                <PassiveIcon id={PROFESSION_COMBO[profession]} name={combo.name} className="size-9" />
                <div>
                  <span className="font-semibold text-on-wood">{passiveKind({ kind: "combo", id: PROFESSION_COMBO[profession] })}, {combo.name}:</span> {combo.description}
                  <Trigger lines={comboTriggerText(combo)} />
                </div>
              </li>
              {chase.map((id) => (
                <li key={id} className="flex gap-2">
                  <PassiveIcon id={id} name={CHASE_PASSIVES[id].name} className="size-9" />
                  <div>
                    <span className="font-semibold text-on-wood">{passiveKind({ kind: "chase", id })}, {CHASE_PASSIVES[id].name}:</span> {CHASE_PASSIVES[id].description}
                    <Trigger lines={chaseTriggerText(CHASE_PASSIVES[id])} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
