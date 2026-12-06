import { C, type Ctx, type Rand } from "./ink";

/** Papel creme com a trama horizontal fina (seda/linho) da referência. */
export function paintPaper(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = C.paper;
  ctx.fillRect(x, y, w, h);
}

/** Manchas suaves de envelhecimento num trecho do papel. */
export function paintStains(ctx: Ctx, r: Rand, x: number, y: number, w: number, h: number): void {
  // Manchas suaves de envelhecimento.
  for (let i = 0; i < (w * h) / 60000; i++) {
    const cx = x + r() * w;
    const cy = y + r() * h;
    const rad = 40 + r() * 160;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    g.addColorStop(0, "rgba(214,196,160,0.18)");
    g.addColorStop(1, "rgba(214,196,160,0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }
}

/** Trama canelada: linhas horizontais muito finas por cima de tudo. */
export function paintWeave(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  // Cada fileira depende só do seu índice, então blocos vizinhos casam sem emenda.
  for (let row = Math.floor(y / 2.2); row * 2.2 < y + h; row++) {
    const v = Math.sin(row * 12.9898) * 43758.5453;
    const light = v - Math.floor(v) < 0.5;
    ctx.fillStyle = light ? "rgba(255,250,235,0.16)" : "rgba(120,100,70,0.07)";
    ctx.fillRect(x, row * 2.2, w, 0.8);
  }
}

/** Chão: pontilhado em manchas, mais denso perto das árvores. */
export function paintGroundStipple(ctx: Ctx, r: Rand, x: number, y: number, w: number, h: number): void {
  const patches = Math.floor((w * h) / 9000);
  for (let i = 0; i < patches; i++) {
    const cx = x + r() * w;
    const cy = y + r() * h;
    const rx = 30 + r() * 90;
    const ry = rx * (0.25 + r() * 0.3);
    const n = Math.floor(rx * ry * 0.06);
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r());
      ctx.fillStyle = r() < 0.7 ? "rgba(92,78,58,0.55)" : "rgba(150,140,90,0.45)";
      const s = 0.7 + r() * 1.3;
      ctx.fillRect(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, s * 1.6, s);
    }
  }
}

/** Água: linhas onduladas finas, à maneira dos rolos. */
export function paintWater(ctx: Ctx, r: Rand, pts: number[]): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i]!, pts[i + 1]!);
  ctx.closePath();
  ctx.fillStyle = C.water;
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.clip();
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    minX = Math.min(minX, pts[i]!); maxX = Math.max(maxX, pts[i]!);
    minY = Math.min(minY, pts[i + 1]!); maxY = Math.max(maxY, pts[i + 1]!);
  }
  ctx.strokeStyle = "rgba(47,60,80,0.55)";
  ctx.lineWidth = 0.8;
  for (let yy = minY; yy < maxY; yy += 7) {
    ctx.beginPath();
    let xx = minX - 20 + r() * 10;
    ctx.moveTo(xx, yy);
    while (xx < maxX + 20) {
      const step = 10 + r() * 6;
      ctx.quadraticCurveTo(xx + step / 2, yy - 2.5 - r() * 1.5, xx + step, yy);
      xx += step;
    }
    ctx.stroke();
  }
  ctx.restore();
}
