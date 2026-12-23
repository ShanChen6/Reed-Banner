import type { NextConfig } from "next";

// Các trang cũ nay là phân cảnh của màn chơi /game; giữ đường dẫn cũ để link đã chia sẻ (và iframe ShanVerse
// trỏ tới /demo) vẫn chạy. Tham số (?returnTo=, ?resume=, ?theme=, …) được giữ nguyên khi chuyển.
const OLD_PAGES: Record<string, string> = {
  "/play": "/game/play",
  "/demo": "/game/practice",
  "/campaign": "/game/campaign",
  // Leo tháp cũ đã gỡ (còn Tháp Thí Luyện và Tháp Vận Mệnh): link cũ về màn chính.
  "/tower": "/game",
  "/game/tower": "/game",
  "/survival": "/game/survival",
  "/daily": "/game/daily",
  "/arena": "/game/arena",
  "/quests": "/game/quests",
  "/leaderboard": "/game/leaderboard",
  "/profile": "/game/profile",
  "/login": "/game/login",
  "/register": "/game/register",
  "/account": "/game/account",
  // Ban Thưởng gộp vào Công Trạng (Shan 23/12/2026).
  "/game/tier-rewards": "/game/leaderboard?tab=rewards",
  "/dang-nhap": "/game/login",
};

// Ảnh và âm thanh trong public/ mặc định trả `max-age=0`, nên mỗi lần quay lại trình duyệt phải hỏi lại máy chủ cho
// từng tệp. Shan chốt 19/12/2026: giữ 1 ngày, quá hạn thì vẫn dùng bản cũ và tải bản mới ngầm thêm 7 ngày. Tên tệp
// không đổi khi thay ảnh, nên ảnh mới có thể tới chậm tối đa 1 ngày với người đã vào trước đó.
const ASSET_CACHE = "public, max-age=86400, stale-while-revalidate=604800";
const ASSET_DIRS = ["art", "audio", "vay-thanh-ky"];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Ảnh qua next/image giữ cùng thời gian với ảnh tĩnh (mặc định 4 giờ).
  images: { minimumCacheTTL: 86400 },
  headers: async () => ASSET_DIRS.map((dir) => ({ source: `/${dir}/:path*`, headers: [{ key: "Cache-Control", value: ASSET_CACHE }] })),
  redirects: async () => [
    { source: "/login", has: [{ type: "query", key: "form", value: "register" }], destination: "/game/register", permanent: true },
    ...Object.entries(OLD_PAGES).map(([source, destination]) => ({ source, destination, permanent: true })),
  ],
};

export default nextConfig;
