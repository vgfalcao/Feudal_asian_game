import type { Mystery } from "./mystery";

/** Mistério escrito à mão: usado offline, nos testes e quando a IA falhar. */
export const SAMPLE_MYSTERY: Mystery = {
  titulo: "A tigela de chá desaparecida",
  premissa:
    "Na manhã do festival, a tigela de chá preferida do senhor do castelo sumiu da casa de chá de Fuku. " +
    "Cinco pessoas passaram pela varanda antes do meio-dia. Converse com as testemunhas no rolo e descubra quem levou a tigela.",
  suspeitos: [
    { personagem: "ronin_daisuke", local: "ponte" },
    { personagem: "poeta_narihira", local: "templo" },
    { personagem: "oleira_kiku", local: "oficinas" },
    { personagem: "pescador_tetsu", local: "mercado" },
    { personagem: "samurai_kenji", local: "portao_castelo" },
  ],
  testemunhas: [
    {
      personagem: "menina_sachi",
      local: "casa_de_cha",
      depoimento: "Vi alguém sair correndo com um embrulho debaixo de um chapéu de palha bem largo!",
      pista: { atributo: "cabeca", valor: "kasa", negado: false },
    },
    {
      personagem: "vendedor_goro",
      local: "mercado",
      depoimento: "Esbarrei numa pessoa perto da ponte. Tinha mãos livres de ferro: nada de espada na cintura, disso eu tenho certeza.",
      pista: { atributo: "objeto", valor: "espada", negado: true },
    },
  ],
  culpado: "pescador_tetsu",
  epilogo:
    "Tetsu escondeu a tigela no cesto de peixe. Ele não queria roubá-la: tinha quebrado a tampa sem querer " +
    "e levou a peça para Kiku consertar antes que alguém notasse.",
};
