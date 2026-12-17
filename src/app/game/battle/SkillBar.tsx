"use client";
// Thanh kỹ năng của người đang hành động: bấm để dùng (hoặc ngắm mục tiêu), phím số 1–6, xoáy ô miễn phí của hệ Phong.

import type { Dispatch, SetStateAction } from "react";
import { skillText } from "./labels";

import {
  canFreeWhirl,
  PASSIVE,
  comboSkillCost,
  type BattleState,
  type Pos,
  type SkillDef,
  type Whirl,
  type Fighter,
} from "@/core";

import {
  ElementIcon,
} from "../art/icons";
import { SkillIcon } from "../art/skills";

import {
  type Aim,
  type WhirlAim,
} from "./BattleHud";

export interface SkillBarProps {
  readonly actor: Fighter;
  readonly aim: Aim;
  readonly castSkill: (def: SkillDef) => void;
  readonly myTurn: boolean;
  readonly setAim: Dispatch<SetStateAction<Aim>>;
  readonly setPendingWhirl: Dispatch<SetStateAction<Whirl | null>>;
  readonly setSelected: Dispatch<SetStateAction<Pos | null>>;
  readonly setWhirlAim: Dispatch<SetStateAction<WhirlAim>>;
  readonly skills: SkillDef[];
  readonly stacked: boolean;
  readonly state: BattleState;
  readonly whirlAim: WhirlAim;
}

export function SkillBar({
  actor,
  aim,
  castSkill,
  myTurn,
  setAim,
  setPendingWhirl,
  setSelected,
  setWhirlAim,
  skills,
  stacked,
  state,
  whirlAim,
}: SkillBarProps) {
  return (
    <div
      className={
        stacked
          ? "hidden grid-cols-6 gap-1 lg:grid"
          : "grid grid-cols-6 gap-1 sm:flex sm:flex-wrap sm:items-stretch sm:gap-1.5 lg:hidden landscape-short:grid landscape-short:grid-cols-6 landscape-short:gap-1"
      }
      aria-label="Kỹ năng"
    >
      <span className={`w-full text-caption text-on-wood-soft ${stacked ? "col-span-6" : "max-sm:sr-only landscape-short:sr-only"}`}>
        Kỹ năng của {actor.name}:
      </span>
      {skills.map((def, i) => {
        const disabled =
          !myTurn || state.turn.skillUsed || actor.energy < comboSkillCost(actor,def);
        const aiming =
          aim?.skill.id === def.id || whirlAim?.skill?.id === def.id;
        return (
          <button
            key={def.id}
            type="button"
            onClick={() => {
              if (!aiming) return castSkill(def);
              setAim(null);
              setWhirlAim(null);
              setPendingWhirl(null);
            }}
            className={`relative flex w-full items-center rounded-lg p-1 text-caption leading-tight ${stacked ? "h-11 flex-col justify-center p-0.5" : "min-h-11 max-sm:h-12 max-sm:flex-col max-sm:justify-center max-sm:p-0.5 sm:gap-1.5 sm:text-left sm:w-[4.5rem] sm:flex-col sm:gap-0.5 sm:text-center landscape-short:w-auto landscape-short:flex-col landscape-short:gap-0 landscape-short:p-0.5 landscape-short:text-center"} border ${aiming ? "border-frame-gold bg-frame-gold/15 text-title-on-wood" : "border-frame-line-soft bg-wood-panel hover:border-frame-gold"} ${
              disabled && !aiming ? "opacity-40 grayscale" : ""
            }`}
            title={`${skillText(def)}, phím ${i + 1}`}
          >
            {/* Điện thoại: sáu kỹ năng một hàng chỉ icon (Shan 16/12/2026: hai hàng kèm hiệu ứng làm màn trận phải cuộn); tên ở title và trình đọc màn hình. */}
            <SkillIcon def={def} className={stacked ? "size-8 3xl:size-9" : "size-9 shrink-0 sm:size-10 landscape-short:size-6"} />
            {/* Cột trái máy tính: 6 kỹ năng một hàng (Shan chọn 29/11/2026), ô hẹp nên bỏ số phím (còn trong title), giữ giá năng lượng ở góc dưới. */}
            <span className={stacked ? "sr-only" : "absolute left-1 top-1 rounded-br-lg bg-black/70 px-1 text-[11px] font-bold text-white max-sm:hidden"}>
              {i + 1}
            </span>
            <span className={`absolute rounded-lg bg-stat-energy/90 tabular-nums text-white ${stacked ? "bottom-0 right-0 px-0.5 text-[11px] leading-3.5" : "right-1 top-1 rounded-bl-lg px-1 text-[11px]"}`}>
              {comboSkillCost(actor,def)}
            </span>
            {/* Cột trái máy tính chỉ giữ icon (Shan 28/11/2026): tên đọc khi rê chuột (title) và cho trình đọc màn hình. */}
            <span className={stacked ? "sr-only" : "line-clamp-2 min-w-0 max-sm:sr-only sm:text-center landscape-short:w-full landscape-short:truncate landscape-short:pr-0"}>{def.name}</span>
          </button>
        );
      })}
      {myTurn && canFreeWhirl(state) && (
        <button
          type="button"
          onClick={() => {
            setAim(null);
            setSelected(null);
            setWhirlAim(
              whirlAim && !whirlAim.skill
                ? null
                : {
                    skill: null,
                    max: PASSIVE.phongFreeWhirlTurns,
                    center: null,
                  },
            );
          }}
          className={`col-span-6 flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-caption ${stacked ? "" : "sm:col-auto"} ${whirlAim && !whirlAim.skill ? "bg-stat-hp text-white" : "bg-info text-white"}`}
        >
          <ElementIcon element="phong" className="size-3.5" /> Xoay
          miễn phí
        </button>
      )}
    </div>
  );
}
