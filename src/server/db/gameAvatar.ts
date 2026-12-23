import { sql } from "drizzle-orm";
import { accounts } from "./schema";

/**
 * Ảnh đại diện cho bảng công trạng: chỉ chân dung tướng trong game (`/art/…`). Ảnh từ Google, GitHub là ảnh thật của người
 * chơi nên không đưa cho người khác xem; ảnh tải lên nặng tới 120 KB một người nên bảng dùng chữ cái đầu.
 */
export const gameAvatar = sql<string | null>`case when ${accounts.avatarUrl} like '/art/%' then ${accounts.avatarUrl} end`;
