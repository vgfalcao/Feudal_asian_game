import { archBridge, bambooFence, castleGate, machiya, pagoda, rocks, stoneLantern, teaHouse, templeHall, torii, workshop } from "./architecture";
import { paintTree, type FoliageKind } from "./foliage";
import { C, seeded, type Ctx, type Rand } from "./ink";
import { paintGroundStipple, paintPaper, paintStains, paintWater, paintWeave } from "./paper";

export const WORLD_WIDTH = 6000;
export const WORLD_HEIGHT = 1300;
/** Faixa onde as pessoas ficam: visível, sem prédios nem árvores da frente por cima. */
export const PEOPLE_BAND = { top: 700, bottom: 1030 };

interface Drawable {
  x0: number;
  x1: number;
  /** Ordem de pintura: quem está mais embaixo (mais perto) é pintado depois. */
  z: number;
  layer: "base" | "front";
  seed: number;
  draw: (ctx: Ctx, r: Rand) => void;
}

const KINDS: FoliageKind[] = ["leque", "ziguezague", "escamas", "listras", "lobulos"];

/** Composição do rolo: da direita (castelo) para a esquerda (templo), como se lê um emaki. */
export function composeScene(): Drawable[] {
  const r = seeded(20261206);
  const items: Drawable[] = [];
  let seed = 1;
  const add = (x0: number, x1: number, z: number, draw: Drawable["draw"], layer: Drawable["layer"] = "base") =>
    items.push({ x0, x1, z, layer, seed: seed++, draw });
  const tree = (kind: FoliageKind, x: number, baseY: number, size: number, layer: Drawable["layer"] = "base") =>
    add(x - size, x + size, baseY, (ctx, rr) => paintTree(ctx, rr, kind, x, baseY, size), layer);

  // Papel e chão em trechos fixos do mundo (não por bloco), para não haver emendas.
  for (let x = 0; x < WORLD_WIDTH; x += 300) {
    add(x - 200, x + 500, -20, (ctx, rr) => paintStains(ctx, rr, x, 0, 300, WORLD_HEIGHT));
    add(x - 120, x + 420, -10, (ctx, rr) => paintGroundStipple(ctx, rr, x, 330, 300, WORLD_HEIGHT - 330));
  }

  // Rio sob a ponte (pintado antes de tudo que fica no chão).
  add(2500, 3500, -1, (ctx, rr) => paintWater(ctx, rr, [2560, WORLD_HEIGHT, 2860, WORLD_HEIGHT, 3420, 300, 3120, 300]));

  // Árvores do fundo ao longo de todo o rolo.
  for (let x = 20; x < WORLD_WIDTH; x += 70 + r() * 70) {
    if (x > 2950 && x < 3250) continue;
    tree(KINDS[Math.floor(r() * KINDS.length)]!, x, 380 + r() * 150, 210 + r() * 130);
  }

  // Portão do castelo.
  add(5250, 6000, 640, (ctx, rr) => castleGate(ctx, rr, 5300, 640, 640));
  // Rua do mercado: fileira de machiya.
  const noren = [C.blue, "#6b5b4b", C.salmon, C.blue, "#8a9e7a"];
  for (let i = 0; i < 5; i++) {
    const mx = 4250 + i * 185;
    const my = 600 + (i % 2) * 24;
    add(mx - 20, mx + 260, my, (ctx, rr) => machiya(ctx, rr, mx, my, 150, noren[i]!));
  }
  // Casa de chá.
  add(3450, 4150, 660, (ctx, rr) => teaHouse(ctx, rr, 3520, 640, 380));
  // Ponte.
  add(2550, 3400, 760, (ctx, rr) => archBridge(ctx, rr, 2600, 760, 560));
  // Oficinas.
  add(1550, 2500, 640, (ctx, rr) => workshop(ctx, rr, 1580, 620, 250, true));
  add(1550, 2500, 600, (ctx, rr) => workshop(ctx, rr, 1950, 590, 230, false));
  add(1550, 2500, 660, (ctx, rr) => workshop(ctx, rr, 2230, 650, 200, false));
  // Templo na colina: salão como o da referência, pagode e torii.
  add(500, 1300, 640, (ctx, rr) => templeHall(ctx, rr, 620, 640, 420, 1.1));
  add(100, 500, 560, (ctx, rr) => pagoda(ctx, rr, 220, 560, 120, 3));
  add(1250, 1500, 760, (ctx, rr) => torii(ctx, rr, 1300, 760, 150, 150));

  // Árvores do meio, entre os lugares, sem invadir a faixa das pessoas.
  for (const [x, kind, size] of [
    [5200, "escamas", 260], [5960, "leque", 220], [4160, "lobulos", 200], [3400, "ziguezague", 260],
    [2470, "leque", 270], [2080, "escamas", 190], [1480, "listras", 240], [1120, "lobulos", 170],
    [420, "ziguezague", 250], [60, "escamas", 220], [4700, "listras", 160], [3860, "leque", 170],
  ] as const) {
    tree(kind, x, 690 + r() * 20, size);
  }
  // Árvores e objetos dentro da praça. As pessoas ficam numa camada acima,
  // então nada aqui as esconde; isso deixa o rolo denso como a referência.
  for (let x = 120; x < WORLD_WIDTH; x += 240 + r() * 200) {
    if (x > 2620 && x < 3250) continue;
    const y = 780 + r() * 230;
    tree(KINDS[Math.floor(r() * KINDS.length)]!, x, y, 150 + r() * 80);
  }
  for (let x = 60; x < WORLD_WIDTH; x += 140 + r() * 220) {
    if (x > 2600 && x < 3300) continue;
    const y = 720 + r() * 320;
    const roll = r();
    if (roll < 0.35) add(x - 40, x + 40, y, (ctx, rr) => rocks(ctx, rr, x, y, 2 + Math.floor(rr() * 3)));
    else if (roll < 0.55) add(x - 20, x + 20, y, (ctx, rr) => stoneLantern(ctx, rr, x, y));
    else if (roll < 0.7) add(x - 10, x + 140, y, (ctx) => bambooFence(ctx, x, y, 120));
  }

  // Primeiro plano: copas grandes na borda de baixo, por cima das pessoas.
  for (let x = -60; x < WORLD_WIDTH + 100; x += 170 + r() * 130) {
    if (x > 2640 && x < 2980) continue;
    tree(KINDS[Math.floor(r() * KINDS.length)]!, x, 1300 + r() * 50, 260 + r() * 90, "front");
  }

  return items.sort((a, b) => a.z - b.z);
}

/**
 * Pinta um bloco do rolo num canvas. Cada objeto usa a própria semente,
 * então blocos vizinhos desenham a mesma coisa e não aparecem emendas.
 */
export function paintTile(items: Drawable[], layer: Drawable["layer"], x: number, w: number, res: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * res);
  canvas.height = Math.ceil(WORLD_HEIGHT * res);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(res, res);
  ctx.translate(-x, 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, 0, w, WORLD_HEIGHT);
  ctx.clip();

  if (layer === "base") paintPaper(ctx, x, 0, w, WORLD_HEIGHT);
  for (const it of items) {
    if (it.layer !== layer || it.x1 < x || it.x0 > x + w) continue;
    it.draw(ctx, seeded(it.seed * 7919));
  }
  if (layer === "base") paintWeave(ctx, x, 0, w, WORLD_HEIGHT);
  ctx.restore();
  return canvas;
}
