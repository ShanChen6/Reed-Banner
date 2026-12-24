// Hiệu ứng trong trận của bộ trang bị (Shan 24/12/2026, docs/04-equipment/trang-bi.md mục 3). Bộ lấy từ đồ đang mặc lúc vào
// trận (withGear) và đóng băng trong FighterConfig; trận lưu từ trước không có nên chạy đúng như cũ. Không tung xác suất.

export const GEAR_SET_EFFECT_IDS = ["coLau", "hoaLu", "dongCo"] as const;
export type GearSetEffectId = (typeof GEAR_SET_EFFECT_IDS)[number];

/** Bộ đang đạt mốc của một nhân vật. Mốc 9 có cả hiệu ứng của mốc 6; chín ô nên chỉ một bộ đạt được mốc. */
export interface GearSetPower {
  readonly id: GearSetEffectId;
  readonly pieces: 6 | 9;
}

export const GEAR_SET_EFFECT = {
  /** Cờ Lau 6 món: đổi ô mà ăn nối từ hai bước thì người mặc nhận thêm năng lượng, mỗi lần đổi ô một lần. */
  coLauCascadeEnergy: 4,
  /** Cờ Lau 9 món: người mặc hạ một đối thủ thì mọi đồng đội còn sống nhận năng lượng. */
  coLauKoEnergy: 10,
  /** Hoa Lư 6 món: vào trận có Khiên theo máu tối đa, tới khi hết. */
  hoaLuOpenShield: 0.07,
  /** Hoa Lư 9 món: lần đầu máu xuống tới ngưỡng thì nhận thêm Khiên. */
  hoaLuGuardBelow: 0.4,
  hoaLuGuardShield: 0.1,
  /** Đồng Cổ 6 món: cứ hai lượt ra tay của người mặc thì lượt thứ hai tăng Công. */
  dongCoEvery: 2,
  dongCoAtk: 0.12,
  /** Đồng Cổ 9 món: tiếng trống lan sang mọi đồng đội và kéo dài hết lượt sau của phe. */
  dongCoTeamTurns: 2,
} as const;

export const isGearSetEffectId = (id: unknown): id is GearSetEffectId => (GEAR_SET_EFFECT_IDS as readonly unknown[]).includes(id);
