/**
 * Lật trang kiểu bóc giấy từ góc dưới bên phải đi lên. Chuyển từ trình đọc Barefoot
 * (solo.engineer/packages/publication/shell/reader.mjs): nếp gấp là một đường chéo, phần còn phẳng là bản sao
 * trang bị cắt bằng clip-path, phần đã nhấc là hình soi gương của góc bị cắt, vẽ bằng SVG.
 */
type Pt = [number, number];

// Hướng bóc (vuông góc nếp gấp): nghiêng nhiều về phía trên để tờ giấy đi từ dưới lên.
const NX = 0.5;
const NY = Math.sqrt(1 - NX * NX);
const MS = 850;

/** Phần của đa giác nằm một bên nếp gấp x·NX + y·NY = c. */
function clipHalf(poly: Pt[], c: number, below: boolean): Pt[] {
  const out: Pt[] = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const da = a[0] * NX + a[1] * NY - c;
    const db = b[0] * NX + b[1] * NY - c;
    const ina = below ? da <= 0 : da >= 0;
    const inb = below ? db <= 0 : db >= 0;
    if (ina) out.push(a);
    if (ina !== inb) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
}

/** Hình các phần của tờ giấy W×H khi đã bóc được `t` (0 = còn phẳng, 1 = bóc hết). */
export function curlShapes(W: number, H: number, t: number) {
  const full = W * NX + H * NY;
  const c = full - t * (full + 6);
  const rect: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]];
  const front = clipHalf(rect, c, true);
  const cut = clipHalf(rect, c, false);
  const flap = cut.map(([x, y]): Pt => {
    const d = 2 * (x * NX + y * NY - c);
    return [x - d * NX, y - d * NY];
  });
  return { c, lift: full - c, front, cut, flap, bend: clipHalf(front, c - 46, false) };
}

const SVG = `
<defs>
  <linearGradient id="bk-flap" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2a1806" stop-opacity=".34"/><stop offset=".22" stop-color="#2a1806" stop-opacity=".1"/><stop offset=".6" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="bk-under" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#140c04" stop-opacity=".42"/><stop offset=".35" stop-color="#140c04" stop-opacity=".15"/><stop offset="1" stop-color="#140c04" stop-opacity="0"/></linearGradient>
  <linearGradient id="bk-bend" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#140c04" stop-opacity=".24"/><stop offset="1" stop-color="#140c04" stop-opacity="0"/></linearGradient>
</defs>
<polygon fill="url(#bk-under)"/><polygon fill="url(#bk-bend)"/><polygon class="book-curl-paper"/><polygon fill="url(#bk-flap)" stroke="rgba(20,12,4,.18)"/>`;

/**
 * Phủ một bản sao của `sheet` lên chính nó rồi bóc đi (`back`: chạy ngược, tờ giấy phủ xuống lại).
 * `prepare` chỉnh bản sao trước khi hiện; `onEnd` chạy khi xong, trước lúc gỡ bản sao.
 * Trả về hàm gỡ ngay, không gọi `onEnd`.
 */
export function peelSheet(sheet: HTMLElement, back: boolean, prepare: (copy: HTMLElement) => void, onEnd: () => void): () => void {
  const copy = sheet.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  prepare(copy);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.innerHTML = SVG;
  const layer = document.createElement("div");
  layer.className = "book-curl";
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;
  layer.appendChild(copy);
  layer.appendChild(svg);
  const { offsetWidth: W, offsetHeight: H } = sheet;
  const [under, bend, paper, shade] = Array.from(svg.querySelectorAll("polygon"));
  const [gFlap, gUnder, gBend] = Array.from(svg.querySelectorAll("linearGradient"));

  const points = (el: Element, poly: Pt[]) => el.setAttribute("points", poly.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "));
  const draw = (t: number) => {
    const s = curlShapes(W, H, t);
    // Dải màu chạy từ nếp gấp ra xa `len` px, theo hướng bóc.
    const grad = (el: Element, len: number) => {
      const x = s.c * NX, y = s.c * NY;
      Object.entries({ x1: x, y1: y, x2: x + NX * len, y2: y + NY * len }).forEach(([k, v]) => el.setAttribute(k, String(v)));
    };
    copy.style.clipPath = s.front.length > 2 ? `polygon(${s.front.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")})` : "inset(100%)";
    points(under, s.cut);
    points(bend, s.bend);
    points(paper, s.flap);
    points(shade, s.flap);
    grad(gUnder, 90);
    grad(gBend, -46);
    grad(gFlap, -Math.max(1, Math.min(s.lift, 700)));
  };

  let raf = 0;
  let start = 0;
  const drop = () => {
    cancelAnimationFrame(raf);
    clearTimeout(guard);
    layer.remove();
  };
  const finish = () => {
    onEnd();
    drop();
  };
  // Tab ẩn / máy tiết kiệm pin ngừng khung hình: vẫn kết thúc, không để lại trang lật dở.
  const guard = setTimeout(finish, MS + 400);
  const step = (now: number) => {
    start ||= now;
    const p = Math.min(1, (now - start) / MS);
    const e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);
    draw(back ? 1 - e : e);
    if (p < 1) raf = requestAnimationFrame(step);
    else finish();
  };
  draw(back ? 1 : 0);
  sheet.appendChild(layer);
  raf = requestAnimationFrame(step);
  return drop;
}
