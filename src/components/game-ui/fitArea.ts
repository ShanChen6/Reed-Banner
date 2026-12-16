/**
 * Chiều cao phần nội dung của màn vừa khung (ModeScreen fit="scroll", phần dưới thẻ `[data-slot="mode-fit-body"]`) chứa
 * `el`, khi phần đó đang tự cuộn (máy tính từ 1280px). Ngoài khung đó, hoặc màn hẹp hơn, trả `null` để bàn cờ tính theo
 * cửa sổ như cũ. Dùng cho bàn đo bằng JS; bàn tính bằng CSS thì dùng đơn vị `cqh` (phần đó là container `mode-fit`).
 */
export function fitAreaHeight(el: Element): number | null {
  const body = el.closest<HTMLElement>('[data-slot="mode-fit-body"]');
  // Điện thoại: phần dưới thẻ cũng tự cuộn (cao đúng màn) nhưng bàn vẫn tính theo cửa sổ như cũ.
  if (!body || window.innerWidth < 640 || getComputedStyle(body).overflowY !== "auto") return null;
  return body.clientHeight;
}

/** Điện thoại: phần tự cuộn không thấp hơn chừng này dù màn rất thấp (khi đó trang cuộn). */
const PHONE_FILL_MIN_PX = 220;

/**
 * Điện thoại (Shan 15/12/2026, màn gói trong một màn hình): đặt `max-height` cho phần tự cuộn (thân tháp, danh sách
 * chính) bằng phần còn lại của cửa sổ, chừa header, thanh nút dính đáy và thanh tab dưới; trang không cuộn. Đo bằng
 * cách nới hết cỡ rồi trừ phần trang tràn. Trả hàm dọn để dùng trong `useLayoutEffect`.
 */
export function fillPhoneHeight(el: HTMLElement, min = PHONE_FILL_MIN_PX): () => void {
  // Đánh dấu để `.ui-tab-body` bỏ cao tối thiểu (màn đã tự vừa một màn hình).
  el.dataset.phoneFit = "";
  const size = () => {
    el.style.maxHeight = `${window.innerHeight}px`;
    // Điện thoại (16/12/2026): phần dưới thanh thẻ tự cuộn và cao đúng màn, nên đo phần tràn của nó thay vì của trang.
    const body = el.closest<HTMLElement>(".ui-tab-body");
    const inner = body && getComputedStyle(body).overflowY === "auto";
    const over = inner ? body.scrollHeight - body.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
    el.style.maxHeight = `${Math.max(min, el.clientHeight - over)}px`;
  };
  size();
  window.addEventListener("resize", size);
  return () => {
    window.removeEventListener("resize", size);
    el.style.maxHeight = "";
    delete el.dataset.phoneFit;
  };
}
