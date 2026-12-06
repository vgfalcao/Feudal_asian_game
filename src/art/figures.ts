import type { Character } from "../../shared/catalog";
import { C, inkStyle, line, poly, type Ctx, type Rand } from "./ink";

/** Cores das roupas, em pigmentos suaves como os da referência. */
export const CLOTH: Record<string, string> = {
  indigo: "#6f86ad",
  vermelho: "#d8826a",
  ocre: "#e0bb74",
  verde: "#a7bf94",
  branco: "#f6f0e3",
  cinza: "#b5b0a8",
};

const SKIN = C.skin;

/**
 * Figura humana em nanquim fino, pés em (0,0), cerca de 70 unidades de altura.
 * Roupa, cabeça e objeto vêm dos atributos do catálogo: é o que as pistas citam.
 */
export function paintFigure(ctx: Ctx, r: Rand, c: Character): void {
  const robe = CLOTH[c.attributes.cor_roupa] ?? C.plaster;
  const a = c.attributes;
  const short = a.oficio === "trabalhador" || a.oficio === "artesao";

  // Objetos que ficam atrás do corpo.
  if (a.objeto === "espada") {
    inkStyle(ctx, 3.2);
    ctx.beginPath(); line(ctx, -16, -30, 14, -40); ctx.stroke();
    inkStyle(ctx, 1.8, "#4b3a35");
    ctx.beginPath(); line(ctx, -16, -30, 14, -40); ctx.stroke();
  }
  if (a.objeto === "vara") {
    inkStyle(ctx, 2.4, C.woodDark);
    ctx.beginPath(); line(ctx, -34, -54, 34, -60); ctx.stroke();
    for (const [bx, by] of [[-34, -54], [34, -60]] as const) {
      inkStyle(ctx, 0.7);
      ctx.beginPath(); line(ctx, bx, by, bx - 5, by + 20); line(ctx, bx, by, bx + 5, by + 20); ctx.stroke();
      basket(ctx, bx - 8, by + 20, 16, 14);
    }
  }

  // Pernas e sandálias (curtas para quem trabalha, sob o quimono para os outros).
  const legTop = short ? -24 : -8;
  ctx.fillStyle = SKIN;
  for (const [lx, fx] of [[-4, -8], [4, 7]] as const) {
    poly(ctx, [lx - 2.5, legTop, lx + 2.5, legTop, fx + 2, -3, fx - 2, -3], SKIN, true, 0.8);
    poly(ctx, [fx - 5, -1, fx + 5, -1, fx + 4, 1.5, fx - 5, 1.5], "#6b5444", true, 0.7);
  }

  // Corpo: quimono com mangas largas.
  const hem = short ? -22 : -2;
  const bodyPts = [-9, -52, 9, -52, 13, hem, -13, hem];
  poly(ctx, bodyPts, robe, true, 1);
  // Mangas.
  poly(ctx, [-9, -50, -20, -36, -17, -26, -8, -32], robe, true, 1);
  poly(ctx, [9, -50, 20, -36, 17, -26, 8, -32], robe, true, 1);
  // Sombra suave do lado direito e dobras das mangas.
  ctx.save();
  ctx.beginPath(); ctx.moveTo(bodyPts[0]!, bodyPts[1]!);
  for (let i = 2; i < bodyPts.length; i += 2) ctx.lineTo(bodyPts[i]!, bodyPts[i + 1]!);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = "rgba(90,70,60,0.12)";
  ctx.fillRect(2, -52, 14, 60);
  ctx.restore();
  inkStyle(ctx, 0.6, C.inkSoft);
  ctx.beginPath();
  line(ctx, -12, -44, -15, -32); line(ctx, -15, -45, -18, -34);
  line(ctx, 12, -44, 15, -32); line(ctx, 15, -45, 18, -34);
  line(ctx, -12, hem + 2.5, 12, hem + 2.5);
  ctx.stroke();
  // Gola cruzada e dobras.
  inkStyle(ctx, 0.8);
  ctx.beginPath();
  line(ctx, -5, -52, 3, -38);
  line(ctx, 5, -52, -1, -42);
  for (let i = 0; i < 4; i++) {
    const fx = -9 + i * 6 + (r() - 0.5) * 2;
    ctx.moveTo(fx, -28);
    ctx.quadraticCurveTo(fx + 1, (-30 + hem) / 2, fx + (i - 1.5) * 1.5, hem - 1);
  }
  ctx.stroke();
  // Faixa (obi).
  poly(ctx, [-10, -34, 10, -34, 10.5, -29, -10.5, -29], a.oficio === "guerreiro" ? "#4b3a35" : C.plaster, true, 0.8);
  // Mãos.
  for (const hx of [-18, 18]) {
    ctx.beginPath(); ctx.arc(hx, -26, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = SKIN; ctx.fill(); inkStyle(ctx, 0.7); ctx.stroke();
  }

  // Cabeça.
  ctx.beginPath();
  ctx.ellipse(0, -60, 6, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = SKIN; ctx.fill(); inkStyle(ctx, 0.9); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.fillRect(-3, -61, 1.6, 0.9);
  ctx.fillRect(1.6, -61, 1.6, 0.9);
  ctx.fillStyle = "rgba(210,120,100,0.45)";
  ctx.fillRect(-1, -56.5, 2.2, 0.9);

  switch (a.cabeca) {
    case "kasa":
      poly(ctx, [-17, -63, 17, -63, 0, -77], "#e3cf98", true, 0.9);
      inkStyle(ctx, 0.5, C.inkSoft);
      ctx.beginPath();
      for (let k = -14; k <= 14; k += 3.5) line(ctx, 0, -77, k, -63);
      ctx.stroke();
      break;
    case "eboshi":
      poly(ctx, [-5, -66, 5, -66, 3, -82, -4, -79], C.ink, false);
      break;
    case "careca":
      inkStyle(ctx, 0.5, C.inkSoft);
      ctx.beginPath(); ctx.arc(0, -61, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      break;
    case "coque":
      ctx.beginPath(); ctx.ellipse(0, -64, 7, 5, 0, Math.PI, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -70, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      inkStyle(ctx, 0.9, C.salmon); ctx.beginPath(); line(ctx, -7, -71, 7, -69); ctx.stroke();
      break;
    case "lenco":
      ctx.beginPath(); ctx.ellipse(0, -64, 6.5, 4.5, 0, Math.PI, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();
      poly(ctx, [-6.5, -66, 6.5, -66, 6.5, -63, -6.5, -63], C.plaster, true, 0.7);
      poly(ctx, [6, -65, 10, -67, 10, -63], C.plaster, true, 0.6);
      break;
    case "descoberta":
      ctx.beginPath(); ctx.ellipse(0, -64, 6.5, 4.5, 0, Math.PI, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();
      poly(ctx, [-1.5, -68, 1.5, -68, 1, -74, -1, -74], C.ink, false);
      break;
  }

  // Objetos na frente.
  switch (a.objeto) {
    case "leque":
      ctx.beginPath(); ctx.moveTo(18, -26); ctx.arc(18, -26, 11, -Math.PI * 0.95, -Math.PI * 0.45); ctx.closePath();
      ctx.fillStyle = C.plaster; ctx.fill(); inkStyle(ctx, 0.8); ctx.stroke();
      ctx.beginPath();
      for (let k = 0; k < 5; k++) { const ang = -Math.PI * 0.95 + k * 0.125 * Math.PI; line(ctx, 18, -26, 18 + Math.cos(ang) * 11, -26 + Math.sin(ang) * 11); }
      inkStyle(ctx, 0.5, C.inkSoft); ctx.stroke();
      break;
    case "cesto":
      basket(ctx, 14, -30, 16, 14);
      break;
    case "guarda_chuva":
      inkStyle(ctx, 1); ctx.beginPath(); line(ctx, 18, -26, 18, -84); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -78); ctx.quadraticCurveTo(18, -98, 40, -78); ctx.closePath();
      ctx.fillStyle = C.salmon; ctx.fill(); inkStyle(ctx, 0.9); ctx.stroke();
      ctx.beginPath(); for (let k = 0; k < 6; k++) line(ctx, 18, -89, -4 + k * 8.8, -78); inkStyle(ctx, 0.5, C.inkSoft); ctx.stroke();
      break;
    case "rosario":
      ctx.fillStyle = "#4b3a35";
      for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(17 + Math.sin(k * 0.8) * 2.5, -24 + k * 2.4, 1.1, 0, Math.PI * 2); ctx.fill(); }
      break;
    case "martelo":
      inkStyle(ctx, 2, C.woodDark); ctx.beginPath(); line(ctx, 18, -26, 26, -44); ctx.stroke();
      poly(ctx, [21, -47, 31, -42, 33, -46, 23, -51], "#6b6560", true, 0.8);
      break;
    case "pergaminho":
      poly(ctx, [12, -30, 26, -30, 26, -24, 12, -24], C.plaster, true, 0.8);
      ctx.beginPath(); ctx.ellipse(12, -27, 1.5, 3, 0, 0, Math.PI * 2); ctx.fillStyle = C.salmon; ctx.fill(); inkStyle(ctx, 0.6); ctx.stroke();
      break;
  }
}

/** Cesto trançado (hachura cruzada, como na referência). */
function basket(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  poly(ctx, [x, y, x + w, y, x + w - 2, y + h, x + 2, y + h], "#dcc38e", true, 0.8);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  inkStyle(ctx, 0.5, C.inkSoft);
  ctx.beginPath();
  for (let k = -h; k < w; k += 3) { line(ctx, x + k, y, x + k + h, y + h); line(ctx, x + k + h, y, x + k, y + h); }
  ctx.stroke();
  ctx.restore();
}
