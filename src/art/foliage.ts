import { C, inkStyle, range, type Ctx, type Rand } from "./ink";

export type FoliageKind = "leque" | "ziguezague" | "escamas" | "listras" | "lobulos";

interface Lobe { x: number; y: number; r: number; ry: number }

/** Contorno orgânico da copa: união de lóbulos. */
function lobes(r: Rand, cx: number, cy: number, w: number, h: number): Lobe[] {
  const n = Math.max(4, Math.floor((w * h) / 2600));
  const out: Lobe[] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const rx = range(r, 0.2, 0.32) * Math.min(w, h * 1.8);
    out.push({ x: cx + Math.cos(a) * d * w * 0.4, y: cy + Math.sin(a) * d * h * 0.36, r: rx, ry: rx * range(r, 0.5, 0.7) });
  }
  return out;
}

function clipLobes(ctx: Ctx, ls: Lobe[]): void {
  ctx.beginPath();
  for (const l of ls) {
    ctx.moveTo(l.x + l.r, l.y);
    ctx.ellipse(l.x, l.y, l.r, l.ry, 0, 0, Math.PI * 2);
  }
  ctx.clip();
}

function fillLobes(ctx: Ctx, ls: Lobe[], color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const l of ls) {
    ctx.moveTo(l.x + l.r, l.y);
    ctx.ellipse(l.x, l.y, l.r, l.ry, 0, 0, Math.PI * 2);
  }
  ctx.fill();
}

function inside(ls: Lobe[], x: number, y: number): boolean {
  return ls.some((l) => ((x - l.x) / l.r) ** 2 + ((y - l.y) / l.ry) ** 2 < 1);
}

/** Galhos claros com contorno escuro, que aparecem entre as folhas na referência. */
export function paintBranches(ctx: Ctx, r: Rand, x: number, y: number, angle: number, len: number, width: number, depth: number): void {
  if (depth <= 0 || len < 6) return;
  const x2 = x + Math.cos(angle) * len;
  const y2 = y + Math.sin(angle) * len;
  const mx = (x + x2) / 2 + (r() - 0.5) * len * 0.3;
  const my = (y + y2) / 2 + (r() - 0.5) * len * 0.3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  inkStyle(ctx, width + 1.6);
  ctx.stroke();
  inkStyle(ctx, Math.max(0.6, width - 0.4), C.bark);
  ctx.stroke();
  const kids = 2 + (r() < 0.4 ? 1 : 0);
  for (let i = 0; i < kids; i++) {
    paintBranches(ctx, r, x2, y2, angle + (r() - 0.5) * 1.1, len * range(r, 0.45, 0.65), width * 0.65, depth - 1);
  }
}

/** Tronco retorcido: dois contornos, casca riscada e nós escuros. */
export function paintTrunk(ctx: Ctx, r: Rand, x: number, baseY: number, height: number, width: number): { topX: number; topY: number } {
  const lean = (r() - 0.5) * width * 1.6;
  const topX = x + lean;
  const topY = baseY - height;
  const sway = (r() - 0.5) * width * 2.4;
  const left = [x - width * 0.75, baseY, x - width * 0.5 + sway, baseY - height * 0.5, topX - width * 0.32, topY];
  const right = [topX + width * 0.32, topY, x + width * 0.5 + sway, baseY - height * 0.5, x + width * 0.75, baseY];
  ctx.beginPath();
  ctx.moveTo(left[0]!, left[1]!);
  ctx.quadraticCurveTo(left[2]!, left[3]!, left[4]!, left[5]!);
  ctx.lineTo(right[0]!, right[1]!);
  ctx.quadraticCurveTo(right[2]!, right[3]!, right[4]!, right[5]!);
  // Raízes.
  ctx.quadraticCurveTo(x + width * 0.4, baseY - 4, x + width * 1.1, baseY + 4);
  ctx.lineTo(x - width * 1.1, baseY + 4);
  ctx.quadraticCurveTo(x - width * 0.4, baseY - 4, left[0]!, left[1]!);
  ctx.fillStyle = C.bark;
  ctx.fill();
  inkStyle(ctx, 1.4);
  ctx.stroke();

  ctx.save();
  ctx.clip();
  // Casca: traços curtos verticais e uma linha interna de contorno duplo.
  inkStyle(ctx, 0.8, C.inkSoft);
  ctx.beginPath();
  for (let i = 0; i < height * width * 0.05; i++) {
    const t = r();
    const cx = x + sway * Math.sin(t * Math.PI) + lean * t + (r() - 0.5) * width * (1 - t * 0.5);
    const cy = baseY - t * height;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + (r() - 0.5) * 2, cy - 3 - r() * 5);
  }
  ctx.stroke();
  inkStyle(ctx, 1);
  ctx.beginPath();
  ctx.moveTo(x - width * 0.45, baseY);
  ctx.quadraticCurveTo(x - width * 0.25 + sway, baseY - height * 0.5, topX - width * 0.1, topY);
  ctx.stroke();
  // Nós (olhos escuros).
  for (let i = 0; i < Math.floor(r() * 2.4); i++) {
    const t = range(r, 0.25, 0.75);
    const kx = x + sway * Math.sin(t * Math.PI) + lean * t + (r() - 0.5) * width * 0.4;
    const ky = baseY - t * height;
    ctx.beginPath();
    ctx.ellipse(kx, ky, width * 0.1, width * 0.06, (r() - 0.5) * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = C.ink;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(kx, ky, width * 0.18, width * 0.11, 0, 0, Math.PI * 2);
    inkStyle(ctx, 0.9);
    ctx.stroke();
  }
  ctx.restore();
  return { topX, topY };
}

/** Leque azul: tufos radiais de folhas pontudas (árvore azul-esverdeada da referência). */
function fanCluster(ctx: Ctx, r: Rand, x: number, y: number, s: number): void {
  const n = 9 + Math.floor(r() * 4);
  const rot = r() * Math.PI;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.25;
    const len = s * range(r, 0.75, 1.05);
    const wv = s * 0.17;
    const ca = Math.cos(a), sa = Math.sin(a);
    const px = -sa, py = ca;
    ctx.beginPath();
    ctx.moveTo(x + ca * s * 0.12, y + sa * s * 0.12);
    ctx.quadraticCurveTo(x + ca * len * 0.5 + px * wv, y + sa * len * 0.5 + py * wv, x + ca * len, y + sa * len);
    ctx.quadraticCurveTo(x + ca * len * 0.5 - px * wv, y + sa * len * 0.5 - py * wv, x + ca * s * 0.12, y + sa * s * 0.12);
    ctx.fillStyle = C.tealDark;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + ca * len * 0.22, y + sa * len * 0.22);
    ctx.lineTo(x + ca * len * 0.78, y + sa * len * 0.78);
    inkStyle(ctx, Math.max(0.8, s * 0.07), C.leafBlue);
    ctx.stroke();
  }
}

/** Zigue-zague: fileiras de marcas "ʌʌ" a nanquim sobre aguada ocre e salmão. */
function zigzagMarks(ctx: Ctx, r: Rand, ls: Lobe[], x0: number, y0: number, x1: number, y1: number): void {
  inkStyle(ctx, 0.9);
  ctx.beginPath();
  for (let y = y0; y < y1; y += 6.5) {
    const off = r() * 8;
    for (let x = x0 + off; x < x1; x += 9 + r() * 2) {
      if (!inside(ls, x, y)) continue;
      const jy = (r() - 0.5) * 1.5;
      ctx.moveTo(x, y + jy + 2);
      ctx.lineTo(x + 1.5, y + jy - 1.5);
      ctx.lineTo(x + 3, y + jy + 1.5);
      ctx.lineTo(x + 4.5, y + jy - 1.5);
      ctx.lineTo(x + 6, y + jy + 2);
    }
  }
  ctx.stroke();
}

/** Escamas: manchas escuras irregulares e densas (copas ameixa). */
function scaleMarks(ctx: Ctx, r: Rand, ls: Lobe[], x0: number, y0: number, x1: number, y1: number): void {
  ctx.fillStyle = C.plumDark;
  for (let y = y0; y < y1; y += 4.5) {
    for (let x = x0 + r() * 4; x < x1; x += 5 + r() * 2) {
      if (!inside(ls, x, y) || r() < 0.18) continue;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2 + r() * 2, y - 1 - r() * 2);
      ctx.lineTo(x + 4 + r() * 1.5, y + r() * 1.5);
      ctx.lineTo(x + 2, y + 2 + r() * 1.5);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/** Listras: traços verticais escuros e azul-claros (copas ardósia). */
function streakMarks(ctx: Ctx, r: Rand, ls: Lobe[], x0: number, y0: number, x1: number, y1: number): void {
  for (const [color, w] of [[C.plumDark, 1.3], [C.slateLight, 0.9]] as const) {
    inkStyle(ctx, w, color);
    ctx.beginPath();
    for (let y = y0; y < y1; y += 5) {
      for (let x = x0 + r() * 3; x < x1; x += 3.2 + r() * 1.6) {
        if (!inside(ls, x, y) || r() < 0.2) continue;
        ctx.moveTo(x, y);
        ctx.lineTo(x + (r() - 0.5), y + 3 + r() * 3);
      }
    }
    ctx.stroke();
  }
}

/** Lóbulos: pequenos "couve-flor" amarelos com contorno sinuoso. */
function lobeMarks(ctx: Ctx, r: Rand, ls: Lobe[], x0: number, y0: number, x1: number, y1: number): void {
  for (let y = y0; y < y1; y += 8) {
    for (let x = x0 + r() * 6; x < x1; x += 9 + r() * 3) {
      if (!inside(ls, x, y)) continue;
      const rr = 4 + r() * 2.5;
      ctx.beginPath();
      for (let k = 0; k <= 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        const q = rr * (0.75 + r() * 0.4);
        ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8);
      }
      ctx.closePath();
      ctx.fillStyle = C.yellow;
      ctx.fill();
      inkStyle(ctx, 0.8);
      ctx.stroke();
    }
  }
}

/**
 * Copa de árvore no estilo da referência. Desenha a aguada de base dentro do
 * contorno de lóbulos e cobre com o padrão de marcas do tipo escolhido.
 */
export function paintCanopy(ctx: Ctx, r: Rand, kind: FoliageKind, cx: number, cy: number, w: number, h: number): void {
  const ls = lobes(r, cx, cy, w, h);
  const x0 = cx - w * 0.75, x1 = cx + w * 0.75, y0 = cy - h * 0.75, y1 = cy + h * 0.75;

  ctx.save();
  clipLobes(ctx, ls);
  switch (kind) {
    case "leque": {
      fillLobes(ctx, ls, C.teal);
      // Galhos por baixo dos tufos.
      paintBranches(ctx, r, cx, cy + h * 0.45, -Math.PI / 2 + (r() - 0.5) * 0.4, h * 0.35, 3, 4);
      const s = 13;
      const pts: { x: number; y: number }[] = [];
      for (let y = y0; y < y1; y += s * 1.25) for (let x = x0 + r() * s; x < x1; x += s * 1.35) {
        const px = x + (r() - 0.5) * s * 0.6, py = y + (r() - 0.5) * s * 0.6;
        if (inside(ls, px, py)) pts.push({ x: px, y: py });
      }
      pts.sort(() => r() - 0.5);
      for (const p of pts) fanCluster(ctx, r, p.x, p.y, s * range(r, 0.85, 1.15));
      break;
    }
    case "ziguezague": {
      fillLobes(ctx, ls, C.ochre);
      for (let i = 0; i < ls.length; i++) {
        const l = ls[i]!;
        if (r() < 0.5) {
          ctx.beginPath();
          ctx.ellipse(l.x, l.y, l.r * 0.8, l.ry * 0.8, 0, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(232,140,105,0.55)";
          ctx.fill();
        }
      }
      paintBranches(ctx, r, cx, cy + h * 0.5, -Math.PI / 2, h * 0.3, 2.5, 5);
      zigzagMarks(ctx, r, ls, x0, y0, x1, y1);
      break;
    }
    case "escamas":
      fillLobes(ctx, ls, C.plum);
      scaleMarks(ctx, r, ls, x0, y0, x1, y1);
      paintBranches(ctx, r, cx, cy + h * 0.5, -Math.PI / 2, h * 0.3, 2.5, 4);
      break;
    case "listras":
      fillLobes(ctx, ls, C.slate);
      streakMarks(ctx, r, ls, x0, y0, x1, y1);
      break;
    case "lobulos":
      fillLobes(ctx, ls, "#f0dc95");
      lobeMarks(ctx, r, ls, x0, y0, x1, y1);
      break;
  }
  ctx.restore();

  // Borda recortada a nanquim leve.
  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  inkStyle(ctx, 0.8, C.inkSoft);
  ctx.beginPath();
  for (const l of ls) {
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const px = l.x + Math.cos(a) * l.r, py = l.y + Math.sin(a) * l.ry;
      if (inside(ls.filter((o) => o !== l), px, py)) continue;
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a) * 2, py + Math.sin(a) * 2);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** Árvore completa: tronco grosso e retorcido, galhos e várias massas de folhagem. */
export function paintTree(ctx: Ctx, r: Rand, kind: FoliageKind, x: number, baseY: number, size: number): void {
  const trunkH = size * range(r, 0.3, 0.42);
  const { topX, topY } = paintTrunk(ctx, r, x, baseY, trunkH, size * range(r, 0.11, 0.15));
  const arms = 3 + Math.floor(r() * 2);
  const tips: { x: number; y: number }[] = [];
  for (let i = 0; i < arms; i++) {
    const a = -Math.PI / 2 + ((i / (arms - 1)) - 0.5) * 2.2 + (r() - 0.5) * 0.3;
    const len = size * range(r, 0.16, 0.26);
    paintBranches(ctx, r, topX, topY + 6, a, len, size * 0.035, 2);
    tips.push({ x: topX + Math.cos(a) * len, y: topY + Math.sin(a) * len });
  }
  // Massas de folhagem nas pontas, sobrepostas em camadas horizontais.
  tips.sort((p, q) => p.y - q.y);
  for (const t of tips) {
    paintCanopy(ctx, r, kind, t.x, t.y - size * 0.08, size * range(r, 0.8, 1.1), size * range(r, 0.38, 0.52));
  }
  paintCanopy(ctx, r, kind, topX, topY - size * 0.24, size * range(r, 1.0, 1.35), size * range(r, 0.42, 0.56));
}

/** Arbusto baixo, sem tronco visível. */
export function paintBush(ctx: Ctx, r: Rand, kind: FoliageKind, x: number, baseY: number, size: number): void {
  paintCanopy(ctx, r, kind, x, baseY - size * 0.3, size * 1.4, size * 0.6);
}
