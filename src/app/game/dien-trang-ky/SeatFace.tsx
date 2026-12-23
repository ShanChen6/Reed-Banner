import type { DtkState } from "@/core/dien-trang-ky";
import { cn } from "@/lib/cn";
import { NameAvatar, PlayerAvatar } from "../AccountContext";
import { Portrait } from "../art/portraits";
import { DTK_RIVAL_INFO } from "./rivals";

/** Ảnh đại diện của một ghế: chân dung sứ quân máy, ảnh của mình, hoặc chữ đầu tên người khác. */
export function SeatFace({ state, seat, me, className }: { state: DtkState; seat: number; me?: number; className?: string }) {
  const pl = state.players[seat]!;
  const info = pl.bot ? DTK_RIVAL_INFO[pl.bot] : null;
  if (info) return <Portrait id={pl.bot!} element={info.element} profession={info.profession} className={cn("shrink-0", className)} />;
  if (me === seat || (me === undefined && pl.name === "Bạn")) return <PlayerAvatar className={cn("shrink-0", className)} />;
  // Nhiều người chung máy tên đều là "Người 1", "Người 2": hiện số ghế cho khỏi lẫn.
  return <NameAvatar name={me === undefined ? String(seat + 1) : pl.name} className={cn("shrink-0", className)} />;
}
