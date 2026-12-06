import { Container, Sprite, Texture } from "pixi.js";
import type { Character } from "../../shared/catalog";
import { paintFigure } from "../art/figures";
import { C, inkStyle, seeded } from "../art/ink";

const BOX = { w: 110, h: 130, footY: 112 };
/** Tamanho da figura em relação ao desenho original (~70 unidades de altura). */
const FIGURE_SCALE = 1.2;

/** Sprite da figura (pés na origem) pintado em alta resolução para aguentar o zoom. */
export function drawPerson(c: Character, res: number): Container {
  const scale = res * 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = BOX.w * scale;
  canvas.height = BOX.h * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.translate(BOX.w / 2, BOX.footY);
  ctx.scale(FIGURE_SCALE, FIGURE_SCALE);
  paintFigure(ctx, seeded(c.id.length * 131), c);

  const root = new Container();
  const sprite = new Sprite(Texture.from(canvas));
  sprite.scale.set(1 / scale);
  sprite.position.set(-BOX.w / 2, -BOX.footY);
  root.addChild(sprite);
  root.hitArea = { contains: (x: number, y: number) => x > -30 && x < 30 && y > -100 && y < 8 };
  root.eventMode = "static";
  root.cursor = "pointer";
  return root;
}

/** Marca discreta de "já conversou": um traço salmão sob os pés. */
export function markVisited(person: Container, res: number): void {
  const scale = res * 1.5;
  const canvas = document.createElement("canvas");
  canvas.width = 60 * scale;
  canvas.height = 16 * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  inkStyle(ctx, 1.6, C.salmonDeep);
  ctx.beginPath();
  ctx.ellipse(30, 8, 24, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  const s = new Sprite(Texture.from(canvas));
  s.scale.set(1 / scale);
  s.position.set(-30, -6);
  person.addChildAt(s, 0);
}
