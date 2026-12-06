import { Container, Graphics } from "pixi.js";
import type { Character } from "../../shared/catalog";
import * as P from "./palette";

/**
 * Figura provisória desenhada a partir dos atributos do catálogo.
 * O que o jogador vê aqui (cor, cabeça, objeto) é exatamente o que as pistas citam.
 */
export function drawPerson(c: Character): Container {
  const root = new Container();
  const g = new Graphics();
  root.addChild(g);
  const robe = P.CLOTH[c.attributes.cor_roupa] ?? P.INK;
  const ink = { color: P.INK, width: 2 };

  // Corpo (quimono) e pés.
  g.poly([-14, -70, 14, -70, 24, 0, -24, 0]).fill(robe).stroke(ink);
  g.rect(-14, -40, 28, 6).fill(P.INK); // obi
  g.ellipse(-9, 2, 7, 3).fill(P.INK).ellipse(9, 2, 7, 3).fill(P.INK);

  // Cabeça.
  g.circle(0, -84, 13).fill(0xf1dcc0).stroke(ink);
  switch (c.attributes.cabeca) {
    case "kasa":
      g.poly([-30, -86, 30, -86, 0, -112]).fill(0xd8bf7a).stroke(ink);
      break;
    case "eboshi":
      g.poly([-9, -95, 9, -95, 4, -126, -6, -122]).fill(P.INK);
      break;
    case "coque":
      g.circle(0, -90, 13).fill(P.INK).circle(0, -103, 8).fill(P.INK);
      g.circle(0, -82, 11).fill(0xf1dcc0);
      break;
    case "lenco":
      g.rect(-13, -96, 26, 8).fill(0xf3ecd9).stroke({ color: P.INK, width: 1.5 });
      break;
    case "careca":
      g.arc(0, -84, 13, Math.PI * 1.1, Math.PI * 1.9).stroke({ color: P.INK, width: 1 });
      break;
    case "descoberta":
      g.arc(0, -86, 13, Math.PI, Math.PI * 2).fill(P.INK);
      break;
  }

  // Objeto na mão.
  switch (c.attributes.objeto) {
    case "espada":
      g.moveTo(-18, -38).lineTo(-46, -10).stroke({ color: P.INK, width: 4 });
      break;
    case "leque":
      g.poly([22, -55, 44, -78, 50, -58]).fill(0xf3ecd9).stroke(ink);
      break;
    case "cesto":
      g.roundRect(18, -36, 26, 20, 5).fill(0xb38a4d).stroke(ink);
      break;
    case "vara":
      g.moveTo(-50, -72).lineTo(50, -72).stroke({ color: P.WOOD, width: 4 });
      g.rect(-58, -66, 16, 18).fill(0xb38a4d).stroke(ink).rect(42, -66, 16, 18).fill(0xb38a4d).stroke(ink);
      break;
    case "guarda_chuva":
      g.moveTo(26, -10).lineTo(26, -110).stroke({ color: P.INK, width: 2 });
      g.poly([-6, -110, 58, -110, 26, -134]).fill(P.VERMILION).stroke(ink);
      break;
    case "rosario":
      for (let i = 0; i < 6; i++) g.circle(18 + Math.sin(i) * 4, -56 + i * 5, 2.5).fill(P.INK);
      break;
    case "martelo":
      g.moveTo(20, -40).lineTo(36, -70).stroke({ color: P.WOOD, width: 4 });
      g.rect(28, -80, 18, 10).fill(P.INK);
      break;
    case "pergaminho":
      g.rect(18, -54, 26, 12).fill(0xf3ecd9).stroke(ink);
      break;
  }

  // Área de toque maior que o desenho, para o celular.
  root.hitArea = { contains: (x: number, y: number) => x > -40 && x < 40 && y > -130 && y < 10 };
  root.eventMode = "static";
  root.cursor = "pointer";
  return root;
}

/** Contorno de destaque para quem já foi visitado. */
export function markVisited(person: Container): void {
  const ring = new Graphics().ellipse(0, 4, 34, 10).stroke({ color: P.VERMILION, width: 3, alpha: 0.9 });
  person.addChildAt(ring, 0);
}
