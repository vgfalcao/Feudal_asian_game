import { C, inkStyle, line, poly, range, rect, stipple, type Ctx, type Rand } from "./ink";

/**
 * Arquitetura japonesa desenhada com o tratamento da referência:
 * contorno fino, telhas densas com fileira de pontas redondas, madeira salmão
 * pontilhada, portas com tachas e faixa de mísulas azul e verde.
 * Projeção oblíqua: a profundidade sobe para a direita.
 */
export const OBL = { x: 0.55, y: -0.42 };

/** Superfície salmão com o grão pontilhado da tinta. */
function salmonFill(ctx: Ctx, r: Rand, x: number, y: number, w: number, h: number): void {
  rect(ctx, x, y, w, h, C.salmon, 1);
  stipple(ctx, r, x, y, w, h, 0.35, "rgba(170,70,50,0.35)", 0.8);
}

/** Pilar salmão com base de pedra. */
function pillar(ctx: Ctx, r: Rand, x: number, top: number, bottom: number, w = 7): void {
  salmonFill(ctx, r, x - w / 2, top, w, bottom - top);
  rect(ctx, x - w / 2 - 2, bottom - 4, w + 4, 4, C.stone, 0.8);
}

/** Porta dupla com tachas e argolas, como na referência. */
function studDoor(ctx: Ctx, r: Rand, x: number, y: number, w: number, h: number): void {
  salmonFill(ctx, r, x, y, w, h);
  inkStyle(ctx, 1);
  ctx.beginPath();
  line(ctx, x + w / 2, y, x + w / 2, y + h);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  const cols = Math.max(3, Math.floor(w / 9));
  const rows = Math.max(4, Math.floor(h / 10));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    ctx.beginPath();
    ctx.arc(x + ((i + 0.5) / cols) * w, y + ((j + 0.6) / rows) * h, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(x + w / 2 + s * 4, y + h * 0.5, 2.4, 0, Math.PI * 2);
    inkStyle(ctx, 0.9);
    ctx.stroke();
  }
}

/** Janela de treliça (barras verticais sobre papel claro). */
function lattice(ctx: Ctx, x: number, y: number, w: number, h: number, step = 4): void {
  rect(ctx, x, y, w, h, C.plaster, 1);
  inkStyle(ctx, 0.9);
  ctx.beginPath();
  for (let xx = x + step; xx < x + w; xx += step) line(ctx, xx, y, xx, y + h);
  line(ctx, x, y + h * 0.18, x + w, y + h * 0.18);
  ctx.stroke();
}

/** Faixa de mísulas (tokyō) alternando azul e verde, com arcos salmão. */
function bracketBand(ctx: Ctx, r: Rand, x: number, y: number, w: number, h: number): void {
  rect(ctx, x, y, w, h, C.plaster, 1);
  const n = Math.max(3, Math.round(w / 34));
  const step = w / n;
  for (let i = 0; i <= n; i++) {
    const bx = x + i * step;
    poly(ctx, [bx - 9, y, bx + 9, y, bx + 6, y + h * 0.45, bx - 6, y + h * 0.45], C.blue, true, 0.8);
    poly(ctx, [bx - 5, y + h * 0.45, bx + 5, y + h * 0.45, bx + 3, y + h, bx - 3, y + h], C.blue, true, 0.8);
    ctx.beginPath();
    ctx.arc(bx, y + h * 0.25, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = C.salmonDeep;
    ctx.fill();
    if (i < n) {
      const mx = bx + step / 2;
      poly(ctx, [bx + 9, y + h, bx + 9, y + h * 0.3, mx, y + 2, bx + step - 9, y + h * 0.3, bx + step - 9, y + h], C.salmon, true, 0.8);
      poly(ctx, [mx - 4, y + h, mx - 4, y + h * 0.55, mx, y + h * 0.3, mx + 4, y + h * 0.55, mx + 4, y + h], C.green, true, 0.7);
    }
  }
  stipple(ctx, r, x, y, w, h, 0.08, "rgba(170,70,50,0.25)", 0.7);
}

/**
 * Telhado de quatro águas com empena (irimoya). Linhas de telha densas,
 * fileira de pontas redondas no beiral e cumeeira com empena salmão.
 */
export function roof(ctx: Ctx, r: Rand, x: number, y: number, w: number, d: number, rise: number, color = C.tile, gable = true): void {
  const ox = d * OBL.x, oy = d * OBL.y;
  const ov = Math.max(18, w * 0.12);
  const eaveL = x - ov, eaveR = x + w + ov;
  const ridgeL = x + w * 0.18 + ox * 0.5, ridgeR = x + w * 0.82 + ox * 0.5;
  const ridgeY = y - rise + oy * 0.5;
  const sideR = eaveR + ox;

  // Água lateral (à direita, em profundidade).
  poly(ctx, [eaveR, y, sideR, y + oy, ridgeR + ox * 0.25, ridgeY + oy * 0.2, ridgeR, ridgeY], C.stoneDark, true, 1);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(eaveR, y); ctx.lineTo(sideR, y + oy); ctx.lineTo(ridgeR + ox * 0.25, ridgeY + oy * 0.2); ctx.lineTo(ridgeR, ridgeY); ctx.closePath();
  ctx.clip();
  inkStyle(ctx, 0.7);
  ctx.beginPath();
  for (let t = 0; t <= 1; t += 0.05) line(ctx, eaveR + (sideR - eaveR) * t, y + oy * t, ridgeR + ox * 0.25 * t, ridgeY + oy * 0.2 * t);
  ctx.stroke();
  ctx.restore();

  // Água frontal com beiral curvo.
  const sag = 7;
  ctx.beginPath();
  ctx.moveTo(eaveL, y - 6);
  ctx.quadraticCurveTo((eaveL + eaveR) / 2, y + sag, eaveR, y - 6);
  ctx.lineTo(ridgeR, ridgeY);
  ctx.lineTo(ridgeL, ridgeY);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  inkStyle(ctx, 1.2);
  ctx.stroke();
  ctx.save();
  ctx.clip();
  // Fileiras de telha: linhas convergindo para a cumeeira.
  inkStyle(ctx, 0.8);
  ctx.beginPath();
  const n = Math.floor((eaveR - eaveL) / 4.2);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const bx = eaveL + (eaveR - eaveL) * t;
    const by = y - 6 + Math.sin(t * Math.PI) * sag * 0.9;
    const tx = ridgeL + (ridgeR - ridgeL) * t;
    line(ctx, bx, by, tx, ridgeY);
  }
  ctx.stroke();
  ctx.restore();

  // Pontas de telha redondas ao longo do beiral.
  ctx.fillStyle = C.plaster;
  inkStyle(ctx, 0.8);
  for (let xx = eaveL + 3; xx < eaveR - 2; xx += 5.2) {
    const t = (xx - eaveL) / (eaveR - eaveL);
    const yy = y - 6 + Math.sin(t * Math.PI) * sag * 0.9 + 2;
    ctx.beginPath();
    ctx.arc(xx, yy, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Empena e cumeeira.
  if (gable) {
    const gx = (ridgeL + ridgeR) / 2;
    const gh = rise * 0.55;
    poly(ctx, [ridgeL + 8, ridgeY, ridgeR - 8, ridgeY, gx, ridgeY - gh], C.salmon, true, 1);
    stipple(ctx, r, ridgeL + 8, ridgeY - gh, ridgeR - ridgeL - 16, gh, 0.12, "rgba(170,70,50,0.35)", 0.7);
    inkStyle(ctx, 0.8);
    ctx.beginPath();
    ctx.moveTo(gx - 10, ridgeY - gh * 0.35);
    ctx.bezierCurveTo(gx - 16, ridgeY - gh * 0.6, gx - 4, ridgeY - gh * 0.7, gx, ridgeY - gh * 0.5);
    ctx.bezierCurveTo(gx + 4, ridgeY - gh * 0.7, gx + 16, ridgeY - gh * 0.6, gx + 10, ridgeY - gh * 0.35);
    ctx.stroke();
    poly(ctx, [ridgeL - 6, ridgeY - gh - 2, gx, ridgeY - gh - 10, ridgeR + 6, ridgeY - gh - 2, gx, ridgeY - gh + 2], color, true, 1);
  }
  rect(ctx, ridgeL - 4, ridgeY - 4, ridgeR - ridgeL + 8, 5, C.stoneDark, 1);
}

/** Plataforma de pedra com escadaria frontal de muitos degraus. */
function platform(ctx: Ctx, r: Rand, x: number, y: number, w: number, h: number, d: number, stairW: number): void {
  const ox = d * OBL.x, oy = d * OBL.y;
  poly(ctx, [x + w, y - h, x + w + ox, y - h + oy, x + w + ox, y + oy, x + w, y], C.stoneDark, true, 1);
  rect(ctx, x, y - h, w, h, C.stone, 1);
  inkStyle(ctx, 0.6, C.inkSoft);
  ctx.beginPath();
  for (let yy = y - h + 6; yy < y; yy += 6) line(ctx, x, yy, x + w, yy);
  ctx.stroke();
  // Escada com corrimão.
  const sx = x + w / 2 - stairW / 2;
  const steps = Math.max(5, Math.floor(h / 4));
  for (let i = 0; i < steps; i++) {
    const yy = y - h + (i / steps) * h;
    rect(ctx, sx - i * 0.8, yy, stairW + i * 1.6, h / steps, i % 2 ? C.plaster : "#e7e0cf", 0.7);
  }
  inkStyle(ctx, 1.2);
  ctx.beginPath();
  line(ctx, sx - 2, y - h - 14, sx - steps * 0.8 - 4, y);
  line(ctx, sx + stairW + 2, y - h - 14, sx + stairW + steps * 0.8 + 4, y);
  ctx.stroke();
  stipple(ctx, r, x, y - h, w, h, 0.05, "rgba(80,70,60,0.3)", 0.7);
}

/** Balaustrada da varanda. */
function railing(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  inkStyle(ctx, 1.1);
  ctx.beginPath();
  line(ctx, x, y - h, x + w, y - h);
  line(ctx, x, y - h + 3, x + w, y - h + 3);
  line(ctx, x, y - h * 0.4, x + w, y - h * 0.4);
  for (let xx = x; xx <= x + w; xx += 22) line(ctx, xx, y - h - 2, xx, y);
  ctx.stroke();
  for (let xx = x + 4; xx < x + w - 12; xx += 22) rect(ctx, xx + 2, y - h * 0.4 + 2, 14, h * 0.4 - 4, C.blue, 0.7);
}

/** Salão de templo: plataforma, varanda, pilares, portas, mísulas e telhado. */
export function templeHall(ctx: Ctx, r: Rand, x: number, baseY: number, w: number, scale = 1): void {
  const h = 110 * scale, d = 140 * scale, ph = 36 * scale;
  platform(ctx, r, x - 20, baseY, w + 40, ph, d, w * 0.22);
  const floor = baseY - ph;
  const ox = d * OBL.x * 0.8, oy = d * OBL.y * 0.8;
  // Parede lateral.
  poly(ctx, [x + w, floor - h, x + w + ox, floor - h + oy, x + w + ox, floor + oy, x + w, floor], C.plaster, true, 1);
  for (let t = 0.25; t < 1; t += 0.25) {
    const px = x + w + ox * t, py = floor + oy * t;
    salmonFill(ctx, r, px - 3, py - h, 6, h);
  }
  // Fachada.
  rect(ctx, x, floor - h, w, h, C.plaster, 1);
  const bays = 5;
  const bw = w / bays;
  for (let i = 0; i < bays; i++) {
    const bx = x + i * bw;
    if (i === 2) studDoor(ctx, r, bx + 4, floor - h * 0.78, bw - 8, h * 0.78);
    else lattice(ctx, bx + 5, floor - h * 0.72, bw - 10, h * 0.5);
  }
  for (let i = 0; i <= bays; i++) pillar(ctx, r, x + i * bw, floor - h, floor, 7 * scale);
  salmonFill(ctx, r, x - 4, floor - h, w + 8, 6 * scale);
  bracketBand(ctx, r, x - 6, floor - h - 24 * scale, w + 12, 24 * scale);
  railing(ctx, x - 16, floor + 2, w * 0.38, 16 * scale);
  railing(ctx, x + w * 0.62 + 16, floor + 2, w * 0.38, 16 * scale);
  roof(ctx, r, x, floor - h - 24 * scale, w, d, 95 * scale);
}

/** Pagode de vários andares. */
export function pagoda(ctx: Ctx, r: Rand, x: number, baseY: number, w: number, tiers: number): void {
  let y = baseY;
  let ww = w;
  platform(ctx, r, x - 10, y, w + 20, 18, w * 0.8, w * 0.25);
  y -= 18;
  for (let i = 0; i < tiers; i++) {
    const h = 48 - i * 3;
    const cx = x + (w - ww) / 2;
    rect(ctx, cx, y - h, ww, h, C.plaster, 1);
    for (let k = 0; k <= 3; k++) pillar(ctx, r, cx + (k / 3) * ww, y - h, y, 5);
    studDoor(ctx, r, cx + ww / 3 + 3, y - h * 0.75, ww / 3 - 6, h * 0.75);
    bracketBand(ctx, r, cx - 4, y - h - 12, ww + 8, 12);
    roof(ctx, r, cx, y - h - 12, ww, ww * 0.8, 26, C.tile, false);
    y -= h + 30;
    ww *= 0.86;
  }
  // Remate (sōrin).
  inkStyle(ctx, 2);
  ctx.beginPath();
  line(ctx, x + w / 2 + 8, y + 22, x + w / 2 + 8, y - 70);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2 + 8, y + 6 - i * 10, 7, 2.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.wood;
    ctx.fill();
    inkStyle(ctx, 0.8);
    ctx.stroke();
  }
}

/** Torii salmão. */
export function torii(ctx: Ctx, r: Rand, x: number, baseY: number, w: number, h: number): void {
  for (const px of [x + w * 0.15, x + w * 0.85]) {
    salmonFill(ctx, r, px - 6, baseY - h, 12, h);
    rect(ctx, px - 9, baseY - 8, 18, 8, C.ink, 0.6);
  }
  salmonFill(ctx, r, x + 4, baseY - h * 0.78, w - 8, 10);
  ctx.beginPath();
  ctx.moveTo(x - 14, baseY - h - 2);
  ctx.quadraticCurveTo(x + w / 2, baseY - h + 8, x + w + 14, baseY - h - 2);
  ctx.lineTo(x + w + 18, baseY - h - 14);
  ctx.quadraticCurveTo(x + w / 2, baseY - h - 4, x - 18, baseY - h - 14);
  ctx.closePath();
  ctx.fillStyle = C.ink;
  ctx.fill();
  rect(ctx, x - 6, baseY - h + 2, w + 12, 9, C.salmon, 1);
  rect(ctx, x + w / 2 - 8, baseY - h + 10, 16, h * 0.2, C.plaster, 0.8);
}

/** Casa-loja (machiya): treliça de madeira, cortina noren e telhado de telhas. */
export function machiya(ctx: Ctx, r: Rand, x: number, baseY: number, w: number, nOren = C.blue): void {
  const h = 70, d = 90;
  const ox = d * OBL.x, oy = d * OBL.y;
  poly(ctx, [x + w, baseY - h, x + w + ox, baseY - h + oy, x + w + ox, baseY + oy, x + w, baseY], C.plaster, true, 1);
  rect(ctx, x, baseY - h, w, h, C.wood, 1);
  stipple(ctx, r, x, baseY - h, w, h, 0.12, "rgba(120,80,40,0.35)", 0.7);
  lattice(ctx, x + 6, baseY - h + 12, w * 0.45, h - 18, 3);
  // Noren.
  const nx = x + w * 0.55, nw = w * 0.38;
  rect(ctx, nx, baseY - h + 6, nw, h * 0.45, nOren, 1);
  inkStyle(ctx, 0.8);
  ctx.beginPath();
  for (let k = 1; k < 3; k++) line(ctx, nx + (nw / 3) * k, baseY - h + 6 + h * 0.12, nx + (nw / 3) * k, baseY - h + 6 + h * 0.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(nx + nw / 2, baseY - h + 6 + h * 0.2, 5, 0, Math.PI * 2);
  ctx.fillStyle = C.plaster;
  ctx.fill();
  ctx.stroke();
  rect(ctx, nx, baseY - h * 0.45, nw, h * 0.45 - 2, "#6b5b4b", 0.8);
  // Segundo andar baixo (mushiko) com janela de treliça.
  roof(ctx, r, x, baseY - h, w, d * 0.5, 22, C.tile, false);
  const uh = 34;
  rect(ctx, x + 10, baseY - h - 22 - uh, w - 20, uh, C.plaster, 1);
  lattice(ctx, x + w * 0.25, baseY - h - 22 - uh + 8, w * 0.5, uh - 14, 3);
  roof(ctx, r, x + 10, baseY - h - 22 - uh, w - 20, d, 30, C.tile, false);
}

/** Muralha de pedra com o padrão de blocos poligonais visto na borda da referência. */
export function stoneWall(ctx: Ctx, r: Rand, x: number, baseY: number, w: number, h: number, batter = 0.18): void {
  const top = baseY - h;
  const pts = [x + h * batter, top, x + w - h * batter, top, x + w, baseY, x, baseY];
  poly(ctx, pts, C.stone, true, 1.2);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i]!, pts[i + 1]!);
  ctx.closePath();
  ctx.clip();
  inkStyle(ctx, 0.9);
  for (let yy = top; yy < baseY; yy += 11) {
    let xx = x + r() * 10 - 10;
    ctx.beginPath();
    while (xx < x + w) {
      const bw = 14 + r() * 12;
      ctx.moveTo(xx, yy + r() * 2);
      ctx.lineTo(xx + bw * 0.5, yy - 2 + r() * 2);
      ctx.lineTo(xx + bw, yy + r() * 2);
      ctx.lineTo(xx + bw + (r() - 0.5) * 3, yy + 11);
      xx += bw;
    }
    ctx.stroke();
  }
  stipple(ctx, r, x, top, w, h, 0.06, "rgba(70,60,50,0.35)", 0.8);
  ctx.restore();
}

/** Portão do castelo (yagura-mon) sobre muralha. */
export function castleGate(ctx: Ctx, r: Rand, x: number, baseY: number, w: number): void {
  stoneWall(ctx, r, x, baseY, w * 0.38, 120);
  stoneWall(ctx, r, x + w * 0.62, baseY, w * 0.38, 120);
  const gx = x + w * 0.3, gw = w * 0.4;
  // Passagem do portão.
  rect(ctx, gx, baseY - 95, gw, 95, "#5d4a3c", 1);
  studDoor(ctx, r, gx + gw * 0.1, baseY - 82, gw * 0.8, 82);
  for (const px of [gx + 4, gx + gw - 4]) pillar(ctx, r, px, baseY - 95, baseY, 10);
  roof(ctx, r, gx - 10, baseY - 95, gw + 20, 80, 26, C.tile, false);
  // Torre (yagura) de reboco branco.
  const ty = baseY - 120;
  rect(ctx, x + 20, ty - 70, w - 40, 70, C.plaster, 1.2);
  inkStyle(ctx, 0.8);
  ctx.beginPath();
  line(ctx, x + 20, ty - 18, x + w - 20, ty - 18);
  ctx.stroke();
  for (let xx = x + 50; xx < x + w - 60; xx += 60) lattice(ctx, xx, ty - 56, 26, 22, 3);
  rect(ctx, x + 20, ty - 18, w - 40, 18, "#6b6560", 1);
  roof(ctx, r, x + 20, ty - 70, w - 40, 110, 70, C.tile, true);
}

/** Ponte arqueada (taikobashi) com corrimão salmão e pilares. */
export function archBridge(ctx: Ctx, r: Rand, x: number, baseY: number, w: number): void {
  const rise = w * 0.22;
  const deck = (t: number) => baseY - Math.sin(t * Math.PI) * rise;
  // Pilares na água.
  for (let t = 0.2; t < 0.85; t += 0.2) {
    const px = x + t * w;
    rect(ctx, px - 3, deck(t), 6, baseY - deck(t) + 30, C.woodDark, 0.8);
  }
  // Tabuleiro.
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    ctx.lineTo(x + t * w, deck(t));
  }
  for (let i = 40; i >= 0; i--) {
    const t = i / 40;
    ctx.lineTo(x + t * w + 30, deck(t) - 22);
  }
  ctx.closePath();
  ctx.fillStyle = C.wood;
  ctx.fill();
  inkStyle(ctx, 1);
  ctx.stroke();
  inkStyle(ctx, 0.6, C.inkSoft);
  ctx.beginPath();
  for (let i = 1; i < 40; i++) {
    const t = i / 40;
    line(ctx, x + t * w, deck(t), x + t * w + 30, deck(t) - 22);
  }
  ctx.stroke();
  // Corrimão frontal.
  for (const off of [0, 30]) {
    const dy = off ? -22 : 0;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      ctx.lineTo(x + t * w + off, deck(t) + dy - 18);
    }
    inkStyle(ctx, 4.5);
    ctx.stroke();
    inkStyle(ctx, 3, C.salmon);
    ctx.stroke();
    for (let t = 0; t <= 1.001; t += 0.125) {
      const px = x + t * w + off;
      salmonFill(ctx, r, px - 2.5, deck(t) + dy - 20, 5, 20);
      ctx.beginPath();
      ctx.arc(px, deck(t) + dy - 23, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = C.green;
      ctx.fill();
      inkStyle(ctx, 0.8);
      ctx.stroke();
    }
  }
}

/** Casa de chá: varanda aberta, bancos vermelhos, guarda-sol e lanterna. */
export function teaHouse(ctx: Ctx, r: Rand, x: number, baseY: number, w: number): void {
  const h = 80, d = 110;
  const ox = d * OBL.x, oy = d * OBL.y;
  poly(ctx, [x, baseY, x + w, baseY, x + w + ox, baseY + oy, x + ox, baseY + oy], "#e9dfc6", true, 1);
  rect(ctx, x + ox, baseY + oy - h, w, h, C.plaster, 1);
  lattice(ctx, x + ox + 10, baseY + oy - h + 10, w * 0.4, h * 0.5, 4);
  lattice(ctx, x + ox + w * 0.55, baseY + oy - h + 10, w * 0.35, h * 0.5, 4);
  for (let i = 0; i <= 4; i++) pillar(ctx, r, x + (i / 4) * w, baseY - h, baseY, 6);
  roof(ctx, r, x, baseY - h, w, d, 44, "#c9b98f", false);
  // Bancos com tecido vermelho.
  for (let i = 0; i < 2; i++) {
    const bx = x + 20 + i * (w * 0.5), by = baseY + 30 + i * 10;
    poly(ctx, [bx, by, bx + 90, by, bx + 90 + 18, by - 14, bx + 18, by - 14], C.salmon, true, 1);
    stipple(ctx, r, bx, by - 14, 108, 14, 0.25, "rgba(170,70,50,0.35)", 0.7);
    inkStyle(ctx, 1);
    ctx.beginPath();
    line(ctx, bx + 4, by, bx + 4, by + 12);
    line(ctx, bx + 86, by, bx + 86, by + 12);
    ctx.stroke();
  }
  // Guarda-sol (nodate-gasa).
  const px = x + w + 40, py = baseY + 20;
  inkStyle(ctx, 1.6);
  ctx.beginPath();
  line(ctx, px, py, px - 6, py - 140);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(px - 6, py - 140, 62, 18, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = C.salmon;
  ctx.fill();
  inkStyle(ctx, 1);
  ctx.stroke();
  ctx.beginPath();
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    line(ctx, px - 6, py - 140, px - 6 + Math.cos(a) * 62, py - 140 + Math.sin(a) * 18);
  }
  inkStyle(ctx, 0.6, C.inkSoft);
  ctx.stroke();
  // Lanterna de papel.
  rect(ctx, x + w - 26, baseY - h + 8, 14, 22, C.plaster, 1);
  rect(ctx, x + w - 26, baseY - h + 15, 14, 7, C.salmon, 0.6);
}

/** Oficina: telheiro aberto com bancada, fornalha e lenha. */
export function workshop(ctx: Ctx, r: Rand, x: number, baseY: number, w: number, forge: boolean): void {
  const h = 66, d = 100;
  const ox = d * OBL.x, oy = d * OBL.y;
  poly(ctx, [x, baseY, x + w, baseY, x + w + ox, baseY + oy, x + ox, baseY + oy], "#e3d7bb", true, 1);
  rect(ctx, x + ox, baseY + oy - h, w, h, C.wood, 1);
  inkStyle(ctx, 0.7, C.inkSoft);
  ctx.beginPath();
  for (let xx = x + ox + 6; xx < x + ox + w; xx += 6) line(ctx, xx, baseY + oy - h, xx, baseY + oy);
  ctx.stroke();
  for (let i = 0; i <= 3; i++) {
    const px = x + (i / 3) * w;
    rect(ctx, px - 3, baseY - h, 6, h, C.woodDark, 0.8);
  }
  if (forge) {
    poly(ctx, [x + w * 0.55, baseY - 4, x + w * 0.85, baseY - 4, x + w * 0.8, baseY - 34, x + w * 0.6, baseY - 34], C.stone, true, 1);
    ctx.beginPath();
    ctx.ellipse(x + w * 0.7, baseY - 30, 10, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.salmonDeep;
    ctx.fill();
  } else {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(x + w * 0.55 + i * 9, baseY - 10, 5, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? C.wood : "#d8c49c";
      ctx.fill();
      inkStyle(ctx, 0.8);
      ctx.stroke();
    }
  }
  rect(ctx, x + 12, baseY - 22, w * 0.35, 6, C.woodDark, 0.8);
  roof(ctx, r, x, baseY - h, w, d, 36, "#c9b98f", false);
  range(r, 0, 1);
}

/** Lanterna de pedra (tōrō). */
export function stoneLantern(ctx: Ctx, r: Rand, x: number, baseY: number): void {
  rect(ctx, x - 9, baseY - 6, 18, 6, C.stone, 0.9);
  rect(ctx, x - 3, baseY - 30, 6, 24, C.stone, 0.9);
  rect(ctx, x - 10, baseY - 34, 20, 4, C.stoneDark, 0.9);
  rect(ctx, x - 7, baseY - 48, 14, 14, C.stone, 0.9);
  rect(ctx, x - 3, baseY - 45, 6, 7, C.plaster, 0.7);
  poly(ctx, [x - 15, baseY - 48, x + 15, baseY - 48, x + 5, baseY - 58, x - 5, baseY - 58], C.stoneDark, true, 0.9);
  ctx.beginPath(); ctx.arc(x, baseY - 61, 3, 0, Math.PI * 2); ctx.fillStyle = C.stone; ctx.fill(); inkStyle(ctx, 0.8); ctx.stroke();
  stipple(ctx, r, x - 10, baseY - 58, 20, 58, 0.06, "rgba(70,60,50,0.4)", 0.7);
}

/** Pedras de jardim com contorno e pontilhado. */
export function rocks(ctx: Ctx, r: Rand, x: number, baseY: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const rx = x + (r() - 0.5) * 50, w = 12 + r() * 18, h = 8 + r() * 12;
    const pts: number[] = [];
    for (let k = 0; k < 7; k++) {
      const a = Math.PI + (k / 6) * Math.PI;
      pts.push(rx + Math.cos(a) * w * (0.8 + r() * 0.3), baseY + Math.sin(a) * h * (0.8 + r() * 0.4));
    }
    poly(ctx, pts, C.stone, true, 0.9);
    inkStyle(ctx, 0.6, C.inkSoft);
    ctx.beginPath(); line(ctx, rx - w * 0.3, baseY - h * 0.6, rx + w * 0.1, baseY - h * 0.2); ctx.stroke();
    stipple(ctx, r, rx - w, baseY - h, w * 2, h, 0.08, "rgba(70,60,50,0.4)", 0.7);
  }
}

/** Cerca de bambu baixa. */
export function bambooFence(ctx: Ctx, x: number, baseY: number, w: number): void {
  inkStyle(ctx, 1);
  ctx.beginPath();
  for (let xx = x; xx <= x + w; xx += 14) line(ctx, xx, baseY, xx + 6, baseY - 22);
  for (let xx = x + 14; xx <= x + w + 14; xx += 14) line(ctx, xx, baseY, xx - 8, baseY - 22);
  ctx.stroke();
  inkStyle(ctx, 2.4, C.woodDark);
  ctx.beginPath(); line(ctx, x, baseY - 12, x + w + 6, baseY - 14); ctx.stroke();
}
