/**
 * Catálogo fixo do mundo. A IA só pode montar mistérios com estes ids:
 * ela escolhe quem, onde e o quê, mas nunca inventa pessoas, lugares ou atributos.
 * Cada personagem é descrito por atributos visuais que o jogador consegue ver no
 * rolo; as pistas dos mistérios são restrições sobre esses atributos.
 */

export const ATTRIBUTES = {
  cor_roupa: ["indigo", "vermelho", "ocre", "verde", "branco", "cinza"],
  cabeca: ["kasa", "eboshi", "careca", "coque", "lenco", "descoberta"],
  objeto: ["espada", "leque", "cesto", "vara", "guarda_chuva", "rosario", "martelo", "pergaminho", "nenhum"],
  oficio: ["guerreiro", "religioso", "artesao", "comerciante", "trabalhador", "artista"],
} as const;

export type AttributeName = keyof typeof ATTRIBUTES;
export type AttributeValue<A extends AttributeName = AttributeName> = (typeof ATTRIBUTES)[A][number];
export type Attributes = { [A in AttributeName]: AttributeValue<A> };

export const ATTRIBUTE_NAMES = Object.keys(ATTRIBUTES) as AttributeName[];
export const ALL_ATTRIBUTE_VALUES = [...new Set(ATTRIBUTE_NAMES.flatMap((a) => ATTRIBUTES[a]))] as [string, ...string[]];

/** Rótulos para o jogador (pt-BR). */
export const ATTRIBUTE_LABELS: Record<AttributeName, string> = {
  cor_roupa: "cor da roupa",
  cabeca: "cabeça",
  objeto: "objeto",
  oficio: "ofício",
};

export const VALUE_LABELS: Record<string, string> = {
  indigo: "índigo", vermelho: "vermelho", ocre: "ocre", verde: "verde", branco: "branco", cinza: "cinza",
  kasa: "chapéu de palha (kasa)", eboshi: "chapéu laqueado (eboshi)", careca: "cabeça raspada",
  coque: "coque no cabelo", lenco: "lenço amarrado", descoberta: "cabeça descoberta",
  espada: "espada", leque: "leque", cesto: "cesto", vara: "vara de carregar", guarda_chuva: "guarda-chuva de papel",
  rosario: "rosário", martelo: "martelo", pergaminho: "pergaminho", nenhum: "nada nas mãos",
  guerreiro: "guerreiro", religioso: "religioso", artesao: "artesão", comerciante: "comerciante",
  trabalhador: "trabalhador", artista: "artista",
};

export interface Location {
  id: string;
  name: string;
  nameJa: string;
  description: string;
  /** Faixa horizontal no rolo (coordenadas do mundo). O rolo é lido da direita para a esquerda. */
  x: number;
  width: number;
}

export interface Character {
  id: string;
  name: string;
  description: string;
  attributes: Attributes;
  /** Lugares onde faz sentido este personagem aparecer. */
  locations: string[];
}

export const LOCATIONS = [
  { id: "portao_castelo", name: "Portão do castelo", nameJa: "大手門", description: "Muralha de pedra e portão com guardas.", x: 5200, width: 800 },
  { id: "mercado", name: "Rua do mercado", nameJa: "市場", description: "Barracas de tecido, peixe seco e cerâmica.", x: 4200, width: 1000 },
  { id: "casa_de_cha", name: "Casa de chá", nameJa: "茶屋", description: "Varanda com bancos vermelhos à beira do caminho.", x: 3400, width: 800 },
  { id: "ponte", name: "Ponte arqueada", nameJa: "太鼓橋", description: "Ponte de madeira sobre o rio, com barqueiros embaixo.", x: 2500, width: 900 },
  { id: "oficinas", name: "Bairro das oficinas", nameJa: "職人町", description: "Ferreiros, carpinteiros e oleiros trabalhando.", x: 1500, width: 1000 },
  { id: "templo", name: "Templo na colina", nameJa: "山寺", description: "Escadaria, pagode e pinheiros antigos.", x: 0, width: 1500 },
] as const satisfies readonly Location[];

export type LocationId = (typeof LOCATIONS)[number]["id"];
export const LOCATION_IDS = LOCATIONS.map((l) => l.id) as [LocationId, ...LocationId[]];

export const CHARACTERS = [
  { id: "samurai_kenji", name: "Kenji, o samurai", description: "Guarda do castelo, sério e pontual.",
    attributes: { cor_roupa: "indigo", cabeca: "eboshi", objeto: "espada", oficio: "guerreiro" }, locations: ["portao_castelo", "mercado", "casa_de_cha"] },
  { id: "ronin_daisuke", name: "Daisuke, o rōnin", description: "Samurai sem senhor, vive de bicos.",
    attributes: { cor_roupa: "cinza", cabeca: "kasa", objeto: "espada", oficio: "guerreiro" }, locations: ["ponte", "casa_de_cha", "mercado", "oficinas"] },
  { id: "monge_ryoan", name: "Ryōan, o monge", description: "Monge que desce do templo pedindo esmolas.",
    attributes: { cor_roupa: "ocre", cabeca: "careca", objeto: "rosario", oficio: "religioso" }, locations: ["templo", "ponte", "mercado"] },
  { id: "miko_hana", name: "Hana, a miko", description: "Auxiliar do santuário, vende amuletos.",
    attributes: { cor_roupa: "vermelho", cabeca: "coque", objeto: "nenhum", oficio: "religioso" }, locations: ["templo", "mercado"] },
  { id: "mercadora_oume", name: "Oume, a mercadora de tecidos", description: "Conhece todo mundo e todas as dívidas.",
    attributes: { cor_roupa: "verde", cabeca: "coque", objeto: "leque", oficio: "comerciante" }, locations: ["mercado", "casa_de_cha"] },
  { id: "vendedor_goro", name: "Gorō, o vendedor ambulante", description: "Carrega dois cestos numa vara pelo ombro.",
    attributes: { cor_roupa: "ocre", cabeca: "lenco", objeto: "vara", oficio: "comerciante" }, locations: ["mercado", "ponte", "oficinas", "portao_castelo"] },
  { id: "pescador_tetsu", name: "Tetsu, o pescador", description: "Vende o peixe do dia perto da ponte.",
    attributes: { cor_roupa: "indigo", cabeca: "kasa", objeto: "cesto", oficio: "trabalhador" }, locations: ["ponte", "mercado"] },
  { id: "ferreiro_masa", name: "Masa, o ferreiro", description: "Forja lâminas e ferraduras.",
    attributes: { cor_roupa: "cinza", cabeca: "lenco", objeto: "martelo", oficio: "artesao" }, locations: ["oficinas"] },
  { id: "oleira_kiku", name: "Kiku, a oleira", description: "Faz tigelas de chá famosas na região.",
    attributes: { cor_roupa: "branco", cabeca: "lenco", objeto: "cesto", oficio: "artesao" }, locations: ["oficinas", "mercado", "casa_de_cha"] },
  { id: "poeta_narihira", name: "Narihira, o poeta", description: "Nobre em viagem, escreve versos sobre tudo.",
    attributes: { cor_roupa: "verde", cabeca: "eboshi", objeto: "pergaminho", oficio: "artista" }, locations: ["casa_de_cha", "ponte", "templo"] },
  { id: "dona_cha_fuku", name: "Fuku, dona da casa de chá", description: "Serve chá e ouve conversas alheias.",
    attributes: { cor_roupa: "vermelho", cabeca: "coque", objeto: "guarda_chuva", oficio: "comerciante" }, locations: ["casa_de_cha"] },
  { id: "carregador_jiro", name: "Jirō, o carregador", description: "Leva caixas do porto até o castelo.",
    attributes: { cor_roupa: "branco", cabeca: "descoberta", objeto: "vara", oficio: "trabalhador" }, locations: ["portao_castelo", "ponte", "mercado", "oficinas"] },
  { id: "pintor_sesshu", name: "Sesshū, o pintor", description: "Pinta o rio com nanquim todas as manhãs.",
    attributes: { cor_roupa: "cinza", cabeca: "careca", objeto: "pergaminho", oficio: "artista" }, locations: ["ponte", "templo", "casa_de_cha"] },
  { id: "menina_sachi", name: "Sachi, a menina", description: "Corre por toda parte e vê tudo.",
    attributes: { cor_roupa: "vermelho", cabeca: "descoberta", objeto: "nenhum", oficio: "trabalhador" }, locations: ["mercado", "ponte", "templo", "oficinas", "casa_de_cha"] },
] as const satisfies readonly Character[];

export type CharacterId = (typeof CHARACTERS)[number]["id"];
export const CHARACTER_IDS = CHARACTERS.map((c) => c.id) as [CharacterId, ...CharacterId[]];

const characterIndex = new Map<string, Character>(CHARACTERS.map((c) => [c.id, c]));
const locationIndex = new Map<string, Location>(LOCATIONS.map((l) => [l.id, l]));

export function getCharacter(id: string): Character | undefined {
  return characterIndex.get(id);
}

export function getLocation(id: string): Location | undefined {
  return locationIndex.get(id);
}

export function isValidValue(attribute: string, value: string): attribute is AttributeName {
  return attribute in ATTRIBUTES && (ATTRIBUTES[attribute as AttributeName] as readonly string[]).includes(value);
}
