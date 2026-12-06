import { Container, Graphics, Text } from "pixi.js";
import { LOCATIONS, type Location } from "../../shared/catalog";
import * as P from "./palette";
import { seeded } from "./rng";

export const WORLD_WIDTH = 6000;
export const WORLD_HEIGHT = 1400;
/** Faixa do chão onde ficam prédios e pessoas. */
export const GROUND_TOP = 380;
export const GROUND_BOTTOM = 1120;

/**
 * Desenha o rolo panorâmico com formas provisórias (placeholders).
 * A arte final vai substituir estas funções por sprites, mantendo as mesmas camadas:
 * papel → chão → prédios → [pessoas] → nuvens douradas.
 */
export function buildScroll(): { root: Container; people: Container } {
  const root = new Container();
  const rand = seeded(7);

  root.addChild(drawPaper(rand));
  root.addChild(drawGroundLines());
  for (const loc of LOCATIONS) root.addChild(drawLocation(loc, rand));

  const people = new Container();
  people.sortableChildren = true;
  root.addChild(people);

  root.addChild(drawClouds(rand));
  return { root, people };
}

function drawPaper(rand: () => number): Graphics {
  const g = new Graphics().rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT).fill(P.PAPER);
  // Fibras e manchas do papel.
  for (let i = 0; i < 2500; i++) {
    const x = rand() * WORLD_WIDTH;
    const y = rand() * WORLD_HEIGHT;
    const len = 4 + rand() * 18;
    const ang = rand() * Math.PI;
    g.moveTo(x, y).lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
  }
  g.stroke({ color: P.PAPER_SHADE, width: 1, alpha: 0.6 });
  for (let i = 0; i < 60; i++) {
    g.circle(rand() * WORLD_WIDTH, rand() * WORLD_HEIGHT, 20 + rand() * 90).fill({ color: P.PAPER_SHADE, alpha: 0.18 });
  }
  return g;
}

/** Linhas diagonais do chão: a perspectiva paralela típica dos emaki (sem ponto de fuga). */
function drawGroundLines(): Graphics {
  const g = new Graphics();
  for (let x = -800; x < WORLD_WIDTH; x += 140) {
    g.moveTo(x, GROUND_BOTTOM).lineTo(x + 420, GROUND_TOP);
  }
  return g.stroke({ color: P.INK, width: 1, alpha: 0.08 });
}

/** Caixa em projeção oblíqua: frente + lateral recuando para cima e à esquerda. */
function obliqueBox(g: Graphics, x: number, y: number, w: number, h: number, d: number, front: number, side: number): void {
  const dx = -d * 0.6;
  const dy = -d * 0.5;
  g.rect(x, y - h, w, h).fill(front).stroke({ color: P.INK, width: 2 });
  g.poly([x, y - h, x + dx, y - h + dy, x + dx, y + dy, x, y]).fill(side).stroke({ color: P.INK, width: 2 });
}

function roof(g: Graphics, x: number, y: number, w: number, d: number, color: number, overhang = 30): void {
  const dx = -d * 0.6;
  const dy = -d * 0.5;
  g.poly([
    x - overhang, y,
    x + w + overhang, y,
    x + w + dx * 0.5, y + dy - 40,
    x + dx * 0.5 - overhang * 0.5, y + dy - 40,
    x + dx - overhang, y + dy,
  ]).fill(color).stroke({ color: P.INK, width: 2 });
  // Telhas.
  for (let i = x - overhang + 12; i < x + w + overhang; i += 14) {
    g.moveTo(i, y).lineTo(i + dx * 0.5, y + dy - 40);
  }
  g.stroke({ color: P.INK, width: 1, alpha: 0.35 });
}

function building(g: Graphics, x: number, y: number, w: number, h: number, d: number, roofColor: number): void {
  obliqueBox(g, x, y, w, h, d, P.PLASTER, P.PAPER_SHADE);
  // Pilares de madeira.
  for (let px = x; px <= x + w; px += w / 4) g.rect(px - 3, y - h, 6, h).fill(P.WOOD);
  roof(g, x, y - h, w, d, roofColor);
}

function pine(g: Graphics, x: number, y: number, s: number): void {
  g.moveTo(x, y).bezierCurveTo(x - 10 * s, y - 60 * s, x + 15 * s, y - 120 * s, x, y - 170 * s)
    .stroke({ color: P.INK, width: 6 * s });
  for (let i = 0; i < 4; i++) {
    const cy = y - 70 * s - i * 32 * s;
    g.ellipse(x + (i % 2 ? 25 : -25) * s, cy, 55 * s, 16 * s).fill(P.PINE).stroke({ color: P.INK, width: 1.5 });
  }
}

function drawLocation(loc: Location, rand: () => number): Container {
  const c = new Container();
  const g = new Graphics();
  c.addChild(g);
  const x0 = loc.x;
  const base = GROUND_TOP + 260;

  switch (loc.id) {
    case "portao_castelo":
      g.poly([x0 + 80, base + 60, x0 + 760, base + 60, x0 + 700, base - 120, x0 + 140, base - 120]).fill(P.STONE).stroke({ color: P.INK, width: 2 });
      building(g, x0 + 260, base - 120, 300, 140, 120, P.ROOF);
      roof(g, x0 + 300, base - 360, 220, 90, P.ROOF);
      break;
    case "mercado":
      for (let i = 0; i < 4; i++) building(g, x0 + 60 + i * 230, base + (i % 2) * 90, 170, 110, 90, i % 2 ? P.ROOF : P.WOOD);
      break;
    case "casa_de_cha":
      building(g, x0 + 200, base + 40, 380, 150, 140, P.ROOF);
      for (let i = 0; i < 3; i++) g.rect(x0 + 170 + i * 150, base + 120, 110, 18).fill(P.VERMILION).stroke({ color: P.INK, width: 1.5 });
      g.rect(x0 + 640, base - 160, 6, 260).fill(P.INK);
      g.ellipse(x0 + 643, base - 160, 70, 18).fill(P.VERMILION).stroke({ color: P.INK, width: 2 });
      break;
    case "ponte": {
      g.poly([x0, GROUND_BOTTOM, x0 + 380, GROUND_TOP, x0 + 660, GROUND_TOP, x0 + 280, GROUND_BOTTOM]).fill(P.WATER).stroke({ color: P.INK, width: 2 });
      for (let i = 0; i < 14; i++) {
        const wx = x0 + 60 + rand() * 450;
        const wy = GROUND_TOP + 60 + rand() * 600;
        g.moveTo(wx, wy).quadraticCurveTo(wx + 15, wy - 8, wx + 30, wy);
      }
      g.stroke({ color: P.PLASTER, width: 2, alpha: 0.8 });
      g.moveTo(x0 - 40, base + 140).quadraticCurveTo(x0 + 330, base - 120, x0 + 700, base + 140).stroke({ color: P.VERMILION, width: 26 });
      g.moveTo(x0 - 40, base + 140).quadraticCurveTo(x0 + 330, base - 120, x0 + 700, base + 140).stroke({ color: P.INK, width: 2 });
      break;
    }
    case "oficinas":
      for (let i = 0; i < 3; i++) building(g, x0 + 80 + i * 300, base + 60 - (i % 2) * 80, 220, 120, 100, P.WOOD);
      g.circle(x0 + 160, base - 200, 26).fill({ color: P.INK, alpha: 0.12 });
      g.circle(x0 + 190, base - 250, 34).fill({ color: P.INK, alpha: 0.08 });
      break;
    case "templo":
      for (let i = 0; i < 5; i++) pine(g, x0 + 80 + i * 280 + rand() * 60, base + 160 - rand() * 40, 0.9 + rand() * 0.4);
      for (let i = 0; i < 4; i++) building(g, x0 + 620 + i * 8, base - 40 - i * 110, 160 - i * 20, 70, 80, P.ROOF_GREEN);
      g.rect(x0 + 1130, base - 40, 14, 180).fill(P.VERMILION).rect(x0 + 1260, base - 40, 14, 180).fill(P.VERMILION);
      g.rect(x0 + 1100, base - 50, 205, 18).fill(P.VERMILION).stroke({ color: P.INK, width: 2 });
      g.rect(x0 + 1115, base - 10, 175, 10).fill(P.VERMILION);
      break;
  }

  const label = new Text({
    text: `${loc.nameJa}  ${loc.name}`,
    style: { fontFamily: "Georgia, serif", fontSize: 30, fill: P.INK },
  });
  label.alpha = 0.75;
  label.position.set(x0 + loc.width / 2 - label.width / 2, GROUND_BOTTOM - 40);
  c.addChild(label);
  return c;
}

/** Nuvens douradas (suyari-gasumi) que recortam as cenas, como nos rolos antigos. */
function drawClouds(rand: () => number): Graphics {
  const g = new Graphics();
  const band = (yTop: number, yBottom: number) => {
    for (let x = -100; x < WORLD_WIDTH; x += 260 + rand() * 260) {
      const w = 300 + rand() * 500;
      const y = yTop + rand() * (yBottom - yTop);
      g.roundRect(x, y, w, 70 + rand() * 50, 40).fill({ color: P.GOLD_CLOUD, alpha: 0.9 }).stroke({ color: P.INK, width: 1.5, alpha: 0.6 });
    }
  };
  band(-30, GROUND_TOP - 120);
  band(GROUND_BOTTOM - 10, WORLD_HEIGHT - 60);
  return g;
}
