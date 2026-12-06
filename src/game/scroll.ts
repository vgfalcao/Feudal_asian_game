import { Container, Sprite, Texture } from "pixi.js";
import { PEOPLE_BAND, WORLD_HEIGHT, WORLD_WIDTH, composeScene, paintTile } from "../art/scene";

export { PEOPLE_BAND, WORLD_HEIGHT, WORLD_WIDTH };

const TILE = 1000;

/** Resolução da pintura: mais alta no computador, mais leve no celular. */
export function artResolution(): number {
  const small = Math.min(window.screen.width, window.screen.height) < 700;
  return small ? 1.25 : 2;
}

/**
 * Pinta o rolo em blocos (o Safari do iPhone limita o tamanho de cada canvas)
 * e devolve as camadas: fundo, pessoas e primeiro plano.
 */
export async function buildScroll(): Promise<{ root: Container; people: Container }> {
  const res = artResolution();
  const items = composeScene();
  const root = new Container();
  const base = new Container();
  const people = new Container();
  const front = new Container();
  people.sortableChildren = true;
  root.addChild(base, people, front);

  for (let x = 0; x < WORLD_WIDTH; x += TILE) {
    for (const [layer, parent] of [["base", base], ["front", front]] as const) {
      const canvas = paintTile(items, layer, x, TILE, res);
      const sprite = new Sprite(Texture.from(canvas));
      sprite.position.set(x, 0);
      sprite.scale.set(1 / res);
      parent.addChild(sprite);
    }
    // Deixa o navegador respirar entre blocos.
    await new Promise((done) => setTimeout(done, 0));
  }
  return { root, people };
}
