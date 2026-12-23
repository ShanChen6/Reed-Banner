// Phần tính của đội hình dạng ô (TeamSlots.tsx vẽ): hàm thuần để test được.

/**
 * Bấm một tướng trong bảng chọn mở từ ô `slot`: đã có trong đội thì rút ra; ô đang có người thì thay người đó; ô trống thì
 * thêm vào cuối. Đội đủ `max` mà ô không có người thì giữ nguyên.
 */
export function pickHero(team: readonly string[], slot: number, id: string, max: number): readonly string[] {
  if (team.includes(id)) return team.filter((x) => x !== id);
  if (slot < team.length) return team.map((x, i) => (i === slot ? id : x));
  return team.length < max ? [...team, id] : team;
}
