import { Application, Container } from "pixi.js";
import { getCharacter, getLocation, type Character } from "../shared/catalog";
import { describeClue, validateMystery, type Clue, type Mystery } from "../shared/mystery";
import { SAMPLE_MYSTERY } from "../shared/sample-mystery";
import { Camera } from "./game/camera";
import { drawPerson, markVisited } from "./game/person";
import { PEOPLE_BAND, WORLD_HEIGHT, WORLD_WIDTH, artResolution, buildScroll } from "./game/scroll";
import { seeded } from "./art/ink";

const hud = document.getElementById("hud")!;

interface GameState {
  mystery: Mystery;
  source: string;
  clues: Map<string, Clue>;
  wrongGuesses: Set<string>;
  solved: boolean;
}

async function fetchMystery(): Promise<{ mystery: Mystery; source: string }> {
  try {
    const res = await fetch("/api/mystery", { method: "POST" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { mystery: unknown; source: string };
    // Valida de novo no navegador: o jogo nunca roda um caso sem solução.
    const check = validateMystery(data.mystery);
    if (check.ok) return { mystery: data.mystery as Mystery, source: data.source };
    console.warn("mistério recebido é inválido", check.errors);
  } catch (err) {
    console.info("sem API de mistérios, usando o caso de exemplo", err);
  }
  return { mystery: SAMPLE_MYSTERY, source: "sample" };
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

function renderIntro(state: GameState): void {
  const { mystery, clues } = state;
  const clueList = [...clues.values()].map((c) => `<li>${escapeHtml(describeClue(c))}</li>`).join("");
  hud.innerHTML = `
    <h1>${escapeHtml(mystery.titulo)}</h1>
    <p>${escapeHtml(mystery.premissa)}</p>
    <p><strong>Pistas (${clues.size}/${mystery.testemunhas.length}):</strong></p>
    <ul>${clueList || "<li>nenhuma ainda</li>"}</ul>
    <p class="hint">Arraste para percorrer o rolo, use a roda do mouse ou a pinça para aproximar e toque nas pessoas.
    ${state.source === "sample" ? " (caso de exemplo, sem IA)" : ""}</p>`;
}

function renderPerson(state: GameState, c: Character, onAccuse: () => void, onBack: () => void): void {
  const { mystery } = state;
  const witness = mystery.testemunhas.find((w) => w.personagem === c.id);
  const isSuspect = mystery.suspeitos.some((s) => s.personagem === c.id);
  let body = `<h1>${escapeHtml(c.name)}</h1><p>${escapeHtml(c.description)}</p>`;

  if (witness) {
    body += `<p>“${escapeHtml(witness.depoimento)}”</p><p class="hint">Pista anotada: ${escapeHtml(describeClue(witness.pista))}</p>`;
  } else if (isSuspect) {
    if (state.wrongGuesses.has(c.id)) body += `<p>Já foi acusado(a) e não era o culpado.</p>`;
    else if (!state.solved) body += `<p><button id="accuse">Acusar ${escapeHtml(c.name)}</button></p>`;
  } else {
    body += `<p>Não viu nada de estranho hoje.</p>`;
  }
  body += `<p><button id="back">Voltar ao caso</button></p>`;
  hud.innerHTML = body;
  document.getElementById("accuse")?.addEventListener("click", onAccuse);
  document.getElementById("back")?.addEventListener("click", onBack);
}

function renderSolved(state: GameState, onNew: () => void): void {
  hud.innerHTML = `<h1>Caso resolvido!</h1><p>${escapeHtml(state.mystery.epilogo)}</p>
    <p class="hint">Acusações erradas: ${state.wrongGuesses.size}</p>
    <p><button id="new">Novo mistério</button></p>`;
  document.getElementById("new")?.addEventListener("click", onNew);
}

async function main(): Promise<void> {
  const app = new Application();
  await app.init({ resizeTo: window, background: 0x2f2524, antialias: true, autoDensity: true, resolution: window.devicePixelRatio });
  document.getElementById("app")!.appendChild(app.canvas);

  hud.innerHTML = "<p>Pintando o rolo…</p>";
  const res = artResolution();
  const world = new Container();
  app.stage.addChild(world);
  const { root, people } = await buildScroll();
  world.addChild(root);

  const camera = new Camera(app, world, { worldWidth: WORLD_WIDTH, worldHeight: WORLD_HEIGHT, maxScale: res + 0.5, bottomInset: () => hud.offsetHeight });
  new ResizeObserver(() => camera.refresh()).observe(hud);
  camera.showStart();
  // Atalho de depuração: ?cam=x,y,zoom centraliza a câmera num ponto do rolo.
  const cam = new URLSearchParams(location.search).get("cam")?.split(",").map(Number);
  if (cam && cam.length === 3 && cam.every(Number.isFinite)) camera.centerOn(cam[0]!, cam[1]!, cam[2]!);

  const startGame = async () => {
    hud.innerHTML = "<p>Pintando um novo mistério…</p>";
    people.removeChildren().forEach((p) => p.destroy({ children: true }));
    const { mystery, source } = await fetchMystery();
    const state: GameState = { mystery, source, clues: new Map(), wrongGuesses: new Set(), solved: false };
    const rand = seeded(Date.now());
    const back = () => (state.solved ? renderSolved(state, startGame) : renderIntro(state));

    for (const p of [...mystery.suspeitos, ...mystery.testemunhas]) {
      const c = getCharacter(p.personagem)!;
      const loc = getLocation(p.local)!;
      const sprite = drawPerson(c, res);
      sprite.position.set(loc.x + 80 + rand() * (loc.width - 160), PEOPLE_BAND.top + rand() * (PEOPLE_BAND.bottom - PEOPLE_BAND.top));
      sprite.zIndex = sprite.y;
      sprite.on("pointertap", () => {
        if (camera.wasDrag) return;
        const witness = mystery.testemunhas.find((w) => w.personagem === c.id);
        if (witness && !state.clues.has(c.id)) {
          state.clues.set(c.id, witness.pista);
          markVisited(sprite, res);
        }
        renderPerson(
          state,
          c,
          () => {
            if (c.id === mystery.culpado) {
              state.solved = true;
              renderSolved(state, startGame);
            } else {
              state.wrongGuesses.add(c.id);
              markVisited(sprite, res);
              renderPerson(state, c, () => {}, back);
            }
          },
          back,
        );
      });
      people.addChild(sprite);
    }
    renderIntro(state);
  };

  await startGame();
}

main();
