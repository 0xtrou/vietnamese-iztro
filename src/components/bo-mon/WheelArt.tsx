import type { HoangDao, Planet } from "@/lib/hoang-dao";
import { SIGNS } from "@/lib/story-facts";

/** U+FE0E: vẽ như chữ, không thành emoji trên iOS. */
export const GLYPH = Object.fromEntries(
  Object.entries({ sun: "☉", moon: "☽", mercury: "☿", venus: "♀", mars: "♂", jupiter: "♃", saturn: "♄", uranus: "♅", neptune: "♆", pluto: "♇" }).map(([k, g]) => [k, `${g}\uFE0E`]),
) as Record<Planet, string>;

/** Đẩy các ký hiệu đứng sát nhau ra ít nhất `min` độ. */
export function spread(lons: number[], min = 13): number[] {
  const order = lons.map((lon, i) => ({ lon, i })).sort((a, b) => a.lon - b.lon);
  for (let round = 0; round < 80; round++) {
    order.forEach((p, k) => {
      const next = order[(k + 1) % order.length];
      const gap = next.lon - p.lon + (k === order.length - 1 ? 360 : 0);
      if (gap < min) { p.lon -= (min - gap) / 2; next.lon += (min - gap) / 2; }
    });
  }
  return order.reduce<number[]>((out, p) => { out[p.i] = p.lon; return out; }, []);
}

/** Vòng hoàng đạo đi ngược chiều kim đồng hồ. Biết giờ sinh thì chân trời phía đông (cung Mọc) nằm bên trái, không thì 0° Bạch Dương. */
export function WheelArt({ sky, names }: { sky: HoangDao; names: Record<Planet, string> }) {
  const start = sky.cusps?.[0] ?? 0;
  const place = (lon: number, r: number) => {
    const a = ((lon - start) * Math.PI) / 180;
    return [-Math.cos(a) * r, Math.sin(a) * r].map((n) => Number(n.toFixed(2)));
  };
  const line = (lon: number, r1: number, r2: number, to = lon) => {
    const [[x1, y1], [x2, y2]] = [place(lon, r1), place(to, r2)];
    return { x1, y1, x2, y2 };
  };
  const labels = spread(sky.planets.map((p) => p.lon));
  const at = Object.fromEntries(sky.planets.map((p) => [p.key, p.lon]));
  return (
    <svg className="art-sky art-wheel" viewBox="-200 -200 400 400" role="img"
      aria-label={`Bản đồ sao: ${sky.planets.map((p) => `${names[p.key]} ở ${SIGNS[Math.floor(p.lon / 30)]}`).join(", ")}`}>
      <circle r="197" /><circle r="162" /><circle r="98" />
      {SIGNS.map((s, i) => {
        const mid = i * 30 + 15;
        const [x, y] = place(mid, 179.5);
        const turn = (((mid - start) % 360) + 360) % 360;
        return (
          <g key={s}>
            <line {...line(i * 30, 162, 197)} />
            <text data-on={sky.planets.some((p) => Math.floor(p.lon / 30) === i) || undefined} transform={`translate(${x} ${y}) rotate(${turn < 180 ? 90 - turn : 270 - turn})`} dy="0.35em">{s}</text>
          </g>
        );
      })}
      {sky.cusps?.map((lon, i) => {
        const next = sky.cusps![(i + 1) % 12];
        const [x, y] = place(lon + ((next - lon + 360) % 360) / 2, 107);
        return <g key={i}><line className={i % 3 ? "wheel-cusp" : "wheel-axis"} {...line(lon, 98, 162)} /><text className="wheel-house" x={x} y={y} dy="0.35em">{i + 1}</text></g>;
      })}
      {sky.aspects.filter((x) => x.angle).map((x) => (
        <line key={x.a + x.b} className={x.angle === 60 || x.angle === 120 ? "wheel-soft" : "wheel-hard"} {...line(at[x.a], 98, 98, at[x.b])} />
      ))}
      {sky.planets.map((p, i) => {
        const [x, y] = place(labels[i], 137);
        return (
          <g key={p.key}>
            <line className="wheel-tick" {...line(p.lon, 162, 151, labels[i])} />
            <text className="wheel-planet" data-key={p.key} x={x} y={y} dy="0.35em">{GLYPH[p.key]}</text>
          </g>
        );
      })}
    </svg>
  );
}
