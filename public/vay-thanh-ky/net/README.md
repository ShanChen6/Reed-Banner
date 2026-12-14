# Bộ não sứ quân ở Vây Thành Kỳ

`tianwu-human-b18c384.svgo` là mạng KataGo kiểu người **b18c384nbt-humanv0** (KataGo v1.15.0,
https://github.com/lightvector/KataGo/releases/tag/v1.15.0), đổi sang định dạng gọn của Shanverse với trọng số int8.
Chép nguyên từ repo ShanChen6/shanverse (public/go/), cách đổi xem README ở đó.

Màn Vây Thành Kỳ tải tệp này trong web worker (`src/app/game/vay-thanh-ky/vtk.worker.ts`) khi đấu sứ quân luật đủ trên
máy tính, cất vào Cache API, chạy bằng `src/app/game/vay-thanh-ky/katago/network.ts`. Mỗi độ khó là một trình người:
Dễ 15 kyu, Vừa 5 kyu, Khó 2 dan (`NET_STYLES` trong `engine.ts`). Muốn để tệp ở chỗ khác (CDN) thì đặt
`NEXT_PUBLIC_VTK_NET_URL`.

Mạng và phần toán chép từ KataGo trong `network.ts` / `features.ts` là của David J Wu ("lightvector") và những người đóng
góp KataGo. Xem `LICENSE-KataGo.txt`.
