// Chữ hiển thị của Điền Trang Ký: nhật ký ván, tên ô, tiền.

import { LEVEL_NAME, OMENS, TILES, isScenic, ownedTiles, sellOf, type DtkEvent, type DtkState, type Phase } from "@/core/dien-trang-ky";

export const money = (n: number) => `${n.toLocaleString("vi-VN")} quan`;
export const tileName = (i: number) => TILES[i]?.name ?? "";

/**
 * Lời hỏi khi dừng ở đất người khác (Shan 23/12/2026): đủ hay thiếu tiền đều hỏi cùng một hộp. Tiền tô và giá mua lại đã
 * nằm trên hai nút, nên lời chỉ nêu còn thiếu bao nhiêu, hay vì sao ô không mua lại được.
 */
export function rentPrompt(s: DtkState, ph: Extract<Phase, { k: "rent" }>): string {
  const { cash } = s.players[s.turn]!;
  const owner = s.players[ph.owner]!.name;
  const free = ph.amount === 0;
  const head = free ? `Nhà của ${owner} đang sửa, chưa thu tô.` : `Đất của ${owner}.`;
  const buy =
    ph.buyout === null
      ? `${isScenic(ph.tile) ? "Danh thắng" : LEVEL_NAME[5]} không mua lại được.`
      : cash < ph.buyout
        ? `Mua lại còn thiếu ${money(ph.buyout - cash)}.`
        : free ? "Mua lại không?" : "Nộp tô hay mua lại?";
  if (cash >= ph.amount) return `${head} ${buy}`;
  const sellable = ownedTiles(s, s.turn).reduce((n, i) => n + sellOf(s, i), 0);
  return `${head} ${buy} ${cash + sellable >= ph.amount ? "Chưa đủ nộp tô, phải bán bớt đất." : "Bán hết đất cũng không đủ, nộp tô là phá sản."}`;
}

/** Lời báo ở ô thuế đinh và cống nạp: nói số tiền trước khi trừ (Shan 23/12/2026). */
export function feePrompt(s: DtkState, ph: Extract<Phase, { k: "fee" }>): string {
  const { cash } = s.players[s.turn]!;
  const head = ph.reason === "poll" ? `Thuế đinh: nộp một phần mười tiền mặt, ${money(ph.amount)}.` : `Cống nạp theo số bậc nhà đang có: ${money(ph.amount)}.`;
  if (cash >= ph.amount) return head;
  const sellable = ownedTiles(s, s.turn).reduce((n, i) => n + sellOf(s, i), 0);
  return `${head} ${cash + sellable >= ph.amount ? "Chưa đủ tiền, phải bán bớt đất." : "Bán hết đất cũng không đủ, nộp là phá sản."}`;
}

const PAY_REASON = { poll: "thuế đinh", tribute: "cống nạp", omen: "theo quẻ", boat: "tiền đò", each: "chia cho mỗi người", bail: "tiền chuộc" } as const;

/** Một dòng nhật ký; null với sự kiện không cần kể (đi ô đã có dòng đổ xúc xắc). */
export function eventText(e: DtkEvent, s: DtkState): string | null {
  const who = s.players[e.seat]?.name ?? "";
  const name = (seat: number) => s.players[seat]?.name ?? "";
  switch (e.k) {
    case "roll":
      return `${who} đổ ${e.dice[0]} và ${e.dice[1]}${e.dice[0] === e.dice[1] ? ", ra đôi" : ""}.`;
    case "move":
      return e.back ? `${who} lùi về ${tileName(e.to)}.` : `${who} tới ${tileName(e.to)}.`;
    case "salary":
      return `${who} qua Hoa Lư, lĩnh ${money(e.amount)} lương vòng.`;
    case "buy":
      return `${who} mua ${tileName(e.tile)}${e.level ? `, dựng luôn ${LEVEL_NAME[e.level]}` : ""} (${money(e.cost)}).`;
    case "build":
      return `${who} xây ${tileName(e.tile)} lên ${LEVEL_NAME[e.level]} (${money(e.cost)}).`;
    case "rent":
      return `${who} nộp ${money(e.amount)} tô cho ${name(e.owner)} ở ${tileName(e.tile)}.`;
    case "blessUsed":
      return `${who} được phúc, miễn tô ở ${tileName(e.tile)}.`;
    case "buyout":
      return `${who} mua lại ${tileName(e.tile)} của ${name(e.from)} với giá ${money(e.cost)}.`;
    case "omen": {
      const o = OMENS.find((x) => x.id === e.omen);
      return o ? `${who} rút quẻ “${o.title}”: ${o.text}` : null;
    }
    case "pay":
      return `${who} nộp ${money(e.amount)} ${PAY_REASON[e.reason]}.`;
    case "gain":
      return `${who} nhận ${money(e.amount)}.`;
    case "sell":
      return `${who} bán ${tileName(e.tile)} lại cho triều đình, được ${money(e.amount)}.`;
    case "out":
      return e.resign ? `${who} rời ván, đất về trống.` : `${who} phá sản${e.by !== null ? ` vì nợ ${name(e.by)}` : ""}, đất về trống.`;
    case "jailed":
      return `${who} bị giam vào Lao Ngục.`;
    case "jailStay":
      return `${who} đổ không ra đôi, còn ${e.left} lần thử.`;
    case "freed":
      return e.how === "bail" ? `${who} nộp tiền chuộc, ra khỏi Lao Ngục.` : e.how === "doubles" ? `${who} đổ ra đôi, thoát Lao Ngục.` : `${who} mãn hạn giam, ra khỏi Lao Ngục.`;
    case "blessing":
      return `${who} được phúc: lần nộp tô kế tiếp được miễn.`;
    case "festival":
      return `${who} mở Hội Cờ Lau ở ${tileName(e.tile)}, tô ô này gấp đôi.`;
    case "freeBuild":
      return `Thợ làng dựng giúp ${who}: ${tileName(e.tile)} lên ${LEVEL_NAME[e.level]}.`;
    case "disaster": {
      const owner = s.plots[e.tile]?.owner;
      const of = `${tileName(e.tile)}${owner != null ? ` của ${name(owner)}` : ""}`;
      return e.how === "quake" ? `${who} giáng động đất: nhà ở ${of} sập còn ${LEVEL_NAME[e.level]}.` : `${who} đẩy bão lũ: nhà ở ${of} phải sửa ${e.ruin} lượt, chưa thu tô.`;
    }
    case "monopoly":
      return e.how === "scenic" ? `${who} giữ đủ bốn danh thắng, thắng ngay!` : `${who} giữ hết đất cạnh bàn thứ ${(e.side ?? 0) + 1}, thắng ngay!`;
    case "noDisaster":
      return "May thay chưa có nhà nào bị hại.";
    case "extra":
      return `${who} ra đôi, được đổ thêm một lần.`;
    case "end":
      return `Ván xong. ${name(e.ranking[0]!)} thành phú hộ đất Hoa Lư.`;
  }
}

/** Vì sao ván xong (Shan 16/12/2026: ván kết thúc mà không rõ do thắng ngay hay hết lượt). */
export function endReason(s: DtkState): string {
  const win = [...s.log].reverse().find((e) => e.k === "monopoly");
  if (win && win.k === "monopoly") {
    const who = s.players[win.seat]?.name ?? "";
    return win.how === "scenic" ? `${who} giữ đủ bốn danh thắng nên thắng ngay.` : `${who} giữ hết đất cạnh bàn thứ ${(win.side ?? 0) + 1} nên thắng ngay.`;
  }
  const alive = s.players.filter((p) => !p.out).length;
  if (alive <= 1) return "Các nhà khác đã phá sản hoặc rời ván.";
  return "Không còn người thật trong ván nên chốt hạng theo tài sản.";
}
