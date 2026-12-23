"use client";

import { colorHex, colorOf, type DtkState } from "@/core/dien-trang-ky";
import { Button } from "@/components/ui";
import { SeatFace } from "./SeatFace";

/** Đầu ván (Shan 23/12/2026): hiện thứ tự đi của từng nhà rồi mới bắt đầu, để không vào bàn đã thấy máy mua xong nhà. */
export function OpeningOrder({ state, me, onSkip }: { state: DtkState; me?: number; onSkip: () => void }) {
  return (
    <div className="absolute inset-0 z-50 grid place-items-center bg-black/60 p-3" role="status" aria-live="polite">
      <section className="dtk-opening ui-frame ui-frame--raised flex max-w-full flex-col items-center gap-3 p-4 text-center sm:px-6" aria-label="Thứ tự đi">
        <h2 className="ui-title-on-wood font-serif text-xl font-bold">Thứ tự đi</h2>
        <ol className="flex justify-center gap-1.5 sm:gap-5">
          {state.players.map((p, seat) => (
            <li key={seat} className="dtk-opening__seat flex w-[4.5rem] flex-col items-center gap-1 sm:w-24" style={{ animationDelay: `${seat * 0.35}s` }}>
              <span className="font-serif text-lg font-bold text-frame-gold">{seat + 1}</span>
              <span className="rounded-full p-0.5" style={{ background: colorHex(colorOf(state, seat)) }}>
                <SeatFace state={state} seat={seat} me={me} className="size-14 text-xl max-sm:size-11" />
              </span>
              <span className="w-full font-semibold leading-tight text-on-wood max-sm:text-sm">{me === seat ? "Bạn" : p.name}</span>
            </li>
          ))}
        </ol>
        <p className="text-on-wood-soft">{me === 0 ? "Bạn đi trước." : `${state.players[0]!.name} đi trước.`}</p>
        <Button size="sm" variant="secondary" onClick={onSkip}>Vào ván</Button>
      </section>
    </div>
  );
}
