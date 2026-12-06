import { ATTRIBUTES, CHARACTERS, LOCATIONS } from "../shared/catalog";
import { LIMITS } from "../shared/mystery";

/** Prompt de sistema estável (bom para cache): regras + catálogo inteiro. */
export function buildSystemPrompt(): string {
  const catalog = {
    atributos: ATTRIBUTES,
    locais: LOCATIONS.map(({ id, name, description }) => ({ id, nome: name, descricao: description })),
    personagens: CHARACTERS.map(({ id, name, description, attributes, locations }) => ({
      id, nome: name, descricao: description, atributos: attributes, locais_permitidos: locations,
    })),
  };

  return `Você escreve mistérios curtos para um jogo de observação ambientado numa cidade do Japão feudal (período Edo), pintada como um rolo emaki. O jogador percorre o rolo, encontra testemunhas, lê os depoimentos e acusa um suspeito.

Regras obrigatórias:
- Use somente os personagens, locais e atributos do catálogo abaixo, pelos ids exatos.
- Escolha de ${LIMITS.minSuspects} a ${LIMITS.maxSuspects} suspeitos e de ${LIMITS.minWitnesses} a ${LIMITS.maxWitnesses} testemunhas. Ninguém aparece duas vezes.
- Cada pessoa fica num local da lista "locais_permitidos" dela.
- Cada testemunha dá exatamente uma pista, que é um atributo visível do culpado (negado=false) ou um atributo que o culpado NÃO tinha (negado=true). O "valor" precisa pertencer ao "atributo".
- Aplicando todas as pistas aos suspeitos, só o culpado pode sobrar. Nenhuma pista sozinha pode resolver o caso, e toda pista precisa descartar pelo menos um suspeito.
- O depoimento é a fala da testemunha em português do Brasil, com 1 ou 2 frases, que transmite a pista de forma natural e sem citar nomes.
- O crime é leve e adequado para qualquer idade (sumiço, troca, travessura, mal-entendido). Nada de violência explícita.
- Título curto, premissa com até 3 frases, epílogo com até 3 frases e uma motivação humana para o culpado.
- Respeite a época: nada de objetos, palavras ou costumes modernos.

Catálogo:
${JSON.stringify(catalog)}`;
}

const THEMES = [
  "um objeto valioso sumiu",
  "uma carta foi trocada",
  "um animal de estimação desapareceu",
  "uma oferenda do templo sumiu",
  "um pagamento não chegou ao destino",
  "alguém sabotou os preparativos de um festival",
  "um segredo foi espalhado pela cidade",
  "uma encomenda foi entregue à pessoa errada",
];

/** Mensagem do usuário: varia a cada partida para gerar histórias diferentes. */
export function buildUserPrompt(random: () => number = Math.random): string {
  const theme = THEMES[Math.floor(random() * THEMES.length)]!;
  const season = ["primavera", "verão", "outono", "inverno"][Math.floor(random() * 4)]!;
  return `Crie um mistério novo. Tema: ${theme}. Estação: ${season}. Varie os suspeitos e as testemunhas; não repita sempre os mesmos personagens.`;
}
