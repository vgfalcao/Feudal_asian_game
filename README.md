# Rolo do Mistério (nome provisório)

Jogo de busca e observação num rolo panorâmico do Japão feudal, no estilo dos emaki
(nanquim, cores chapadas, perspectiva paralela, nuvens douradas e textura de papel).
A cada partida, o Claude escreve um mistério novo usando só os personagens e locais do
catálogo; o código confere se o caso existe e tem exatamente uma solução antes de entregar.

## Como rodar

```bash
npm install
npm run dev          # jogo em http://localhost:5173 (sem a API usa o caso de exemplo)
npm test             # testes do validador de mistérios
npm run typecheck
```

Com a API de mistérios (Worker local):

```bash
echo "ANTHROPIC_API_KEY=sua-chave" > .dev.vars   # nunca commitar
npm run build
npm run worker:dev   # jogo + /api/mystery em http://localhost:8787
```

## Publicar (Cloudflare)

Um único Worker serve o jogo (pasta `dist/`) e a rota `/api/mystery`.

```bash
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY
npm run deploy
```

Modelo e esforço ficam em `wrangler.toml` (`CLAUDE_MODEL`, `CLAUDE_EFFORT`).

## Estrutura

| Pasta | O que tem |
|---|---|
| `shared/catalog.ts` | Catálogo fixo: atributos visuais, 6 locais e 14 personagens. |
| `shared/mystery.ts` | Esquema do mistério (Zod) e o validador `validateMystery`. |
| `shared/sample-mystery.ts` | Caso escrito à mão, usado offline e quando a IA falha. |
| `src/art/` | Pintura procedural em Canvas 2D no estilo da referência: papel, folhagens, arquitetura e figuras. |
| `src/game/` | PixiJS: monta o rolo em blocos, câmera com pan/zoom/pinça, figuras clicáveis. |
| `worker/` | Cloudflare Worker que chama a API do Claude com saída estruturada. |
| `tests/` | Testes do catálogo e do validador. |

## Como o mistério funciona

- Cada personagem tem atributos visíveis: cor da roupa, cabeça, objeto e ofício.
- O mistério escolhe 4 a 6 suspeitos e 2 a 4 testemunhas, cada um num local permitido.
- Cada testemunha dá uma pista: um atributo que o culpado tinha (ou não tinha).
- O validador exige que todas as pistas juntas deixem só o culpado, que nenhuma pista
  sozinha resolva o caso e que toda pista descarte alguém.
- Se a IA errar, o Worker devolve os erros para ela corrigir (até 3 tentativas) e,
  se ainda falhar, entrega o caso de exemplo.

## Estilo visual

A arte segue a referência enviada (pintura panorâmica em nanquim fino com cor mineral suave),
adaptada para o Japão feudal. Tudo é desenhado por código em `src/art/`:

- Papel creme com trama horizontal fina e manchas de envelhecimento.
- Cinco tipos de folhagem da referência: leque azul-esverdeado, zigue-zague ocre e salmão,
  escamas ameixa, listras ardósia e lóbulos amarelos. Troncos grossos com nós e casca riscada.
- Arquitetura japonesa com o mesmo tratamento: telhas densas com pontas redondas, madeira
  salmão pontilhada, portas com tachas, mísulas azul e verde, escadarias de pedra.
- O rolo é pintado em blocos de 1000 unidades (o Safari do iPhone limita o tamanho do canvas).
- `?cam=x,y,zoom` na URL centraliza a câmera num ponto (útil para conferir a arte).
