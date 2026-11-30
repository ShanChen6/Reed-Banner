/**
 * Chiều cao phần nội dung của màn vừa khung (ModeScreen fit="scroll", phần dưới thẻ `[data-slot="mode-fit-body"]`) chứa
 * `el`, khi phần đó đang tự cuộn (máy tính từ 1280px). Ngoài khung đó, hoặc màn hẹp hơn, trả `null` để bàn cờ tính theo
 * cửa sổ như cũ. Dùng cho bàn đo bằng JS; bàn tính bằng CSS thì dùng đơn vị `cqh` (phần đó là container `mode-fit`).
 */
export function fitAreaHeight(el: Element): number | null {
  const body = el.closest<HTMLElement>('[data-slot="mode-fit-body"]');
  if (!body || getComputedStyle(body).overflowY !== "auto") return null;
  return body.clientHeight;
}
