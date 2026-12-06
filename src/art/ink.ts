/**
 * Utilitários de pintura no estilo da referência: papel creme canelado,
 * nanquim marrom-escuro em traço fino e pigmentos minerais suaves.
 */
export type Ctx = CanvasRenderingContext2D;
export type Rand = () => number;

export const C = {
  paper: "#ebe1c5",
  paperShade: "#e4d8bb",
  ink: "#2f2524",
  inkSoft: "rgba(47,37,36,0.55)",
  inkFaint: "rgba(47,37,36,0.22)",
  // Arquitetura
  salmon: "#de8f74",
  salmonDeep: "#c9705a",
  blue: "#86acd6",
  green: "#bcd6a0",
  plaster: "#f4eedd",
  stone: "#cdc6b6",
  stoneDark: "#b3ab9b",
  tile: "#bdb9ae",
  wood: "#cfae80",
  woodDark: "#9b7650",
  // Folhagem
  teal: "#8fa898",
  tealDark: "#2f3036",
  leafBlue: "#6d9bd0",
  ochre: "#e6c98c",
  salmonLeaf: "#e89a78",
  plum: "#836a7d",
  plumDark: "#4b3445",
  slate: "#7f7c99",
  slateLight: "#a8c4d2",
  yellow: "#e8c95c",
  bark: "#eadcc0",
  water: "#a9c6d6",
  skin: "#f2dcc8",
};

export function seeded(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const range = (r: Rand, a: number, b: number) => a + r() * (b - a);
export const pick = <T>(r: Rand, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)]!;

export function inkStyle(ctx: Ctx, width = 1, color = C.ink): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

/** Linha levemente trêmula, como pincel fino. */
export function wobbleLine(ctx: Ctx, r: Rand, x1: number, y1: number, x2: number, y2: number, amp = 0.6): void {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(2, Math.floor(len / 14));
  ctx.moveTo(x1, y1);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const j = i === n ? 0 : 1;
    ctx.lineTo(x1 + (x2 - x1) * t + (r() - 0.5) * amp * 2 * j, y1 + (y2 - y1) * t + (r() - 0.5) * amp * 2 * j);
  }
}

export function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number): void {
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
}

/** Pontilhado de pigmento (o "grão" das áreas pintadas da referência). */
export function stipple(ctx: Ctx, r: Rand, x: number, y: number, w: number, h: number, density: number, color: string, size = 0.9): void {
  ctx.fillStyle = color;
  const n = Math.floor(w * h * density);
  for (let i = 0; i < n; i++) {
    ctx.fillRect(x + r() * w, y + r() * h, size * (0.6 + r()), size * (0.6 + r()));
  }
}

/** Polígono preenchido com contorno a nanquim. */
export function poly(ctx: Ctx, pts: number[], fill: string | null, stroke = true, width = 1): void {
  ctx.beginPath();
  ctx.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i]!, pts[i + 1]!);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    inkStyle(ctx, width);
    ctx.stroke();
  }
}

export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string | null, width = 1): void {
  poly(ctx, [x, y, x + w, y, x + w, y + h, x, y + h], fill, true, width);
}
