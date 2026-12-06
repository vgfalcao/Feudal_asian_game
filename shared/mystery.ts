import { z } from "zod";
import {
  ALL_ATTRIBUTE_VALUES,
  ATTRIBUTE_NAMES,
  ATTRIBUTE_LABELS,
  CHARACTER_IDS,
  LOCATION_IDS,
  VALUE_LABELS,
  getCharacter,
  isValidValue,
  type AttributeName,
  type Character,
} from "./catalog";

/**
 * Formato do mistério gerado pela IA. Os enums vêm do catálogo, então a saída
 * estruturada da API já impede ids inventados. Regras que JSON Schema não expressa
 * (unicidade do culpado, lugares permitidos etc.) ficam em validateMystery().
 */
export const ClueSchema = z.object({
  atributo: z.enum(ATTRIBUTE_NAMES as [AttributeName, ...AttributeName[]]),
  valor: z.enum(ALL_ATTRIBUTE_VALUES),
  /** true = "o culpado NÃO tinha esse atributo". */
  negado: z.boolean(),
});

export const PlacementSchema = z.object({
  personagem: z.enum(CHARACTER_IDS),
  local: z.enum(LOCATION_IDS),
});

export const WitnessSchema = z.object({
  personagem: z.enum(CHARACTER_IDS),
  local: z.enum(LOCATION_IDS),
  /** Fala da testemunha, em pt-BR, que transmite a pista sem citar nomes. */
  depoimento: z.string(),
  pista: ClueSchema,
});

export const MysterySchema = z.object({
  titulo: z.string(),
  /** O que aconteceu, contado ao jogador no início. */
  premissa: z.string(),
  suspeitos: z.array(PlacementSchema),
  testemunhas: z.array(WitnessSchema),
  culpado: z.enum(CHARACTER_IDS),
  /** Revelado quando o jogador acerta. */
  epilogo: z.string(),
});

export type Clue = z.infer<typeof ClueSchema>;
export type Mystery = z.infer<typeof MysterySchema>;

export const LIMITS = {
  minSuspects: 4,
  maxSuspects: 6,
  minWitnesses: 2,
  maxWitnesses: 4,
} as const;

export function clueMatches(character: Character, clue: Clue): boolean {
  const has = character.attributes[clue.atributo] === clue.valor;
  return clue.negado ? !has : has;
}

export function describeClue(clue: Clue): string {
  const attr = ATTRIBUTE_LABELS[clue.atributo];
  const value = VALUE_LABELS[clue.valor] ?? clue.valor;
  return clue.negado ? `${attr}: não era ${value}` : `${attr}: ${value}`;
}

/** Suspeitos que continuam possíveis depois de aplicar as pistas. */
export function remainingSuspects(mystery: Mystery, clues: Clue[]): string[] {
  return mystery.suspeitos
    .map((s) => getCharacter(s.personagem))
    .filter((c): c is Character => !!c && clues.every((clue) => clueMatches(c, clue)))
    .map((c) => c.id);
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

/**
 * Garante que o mistério existe no mundo e tem exatamente uma solução,
 * que exige combinar pelo menos duas pistas.
 */
export function validateMystery(input: unknown): ValidationResult {
  const parsed = MysterySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) };
  }
  const m = parsed.data;
  const errors: string[] = [];

  const { minSuspects, maxSuspects, minWitnesses, maxWitnesses } = LIMITS;
  if (m.suspeitos.length < minSuspects || m.suspeitos.length > maxSuspects) {
    errors.push(`suspeitos: precisa de ${minSuspects} a ${maxSuspects}, veio ${m.suspeitos.length}`);
  }
  if (m.testemunhas.length < minWitnesses || m.testemunhas.length > maxWitnesses) {
    errors.push(`testemunhas: precisa de ${minWitnesses} a ${maxWitnesses}, veio ${m.testemunhas.length}`);
  }

  const seen = new Set<string>();
  const people = [...m.suspeitos, ...m.testemunhas];
  for (const p of people) {
    if (seen.has(p.personagem)) errors.push(`${p.personagem} aparece mais de uma vez`);
    seen.add(p.personagem);
    const c = getCharacter(p.personagem);
    if (c && !c.locations.includes(p.local)) {
      errors.push(`${p.personagem} não pode estar em ${p.local} (permitidos: ${c.locations.join(", ")})`);
    }
  }

  if (!m.suspeitos.some((s) => s.personagem === m.culpado)) {
    errors.push(`culpado ${m.culpado} não está entre os suspeitos`);
  }

  for (const [i, w] of m.testemunhas.entries()) {
    if (!isValidValue(w.pista.atributo, w.pista.valor)) {
      errors.push(`testemunhas.${i}.pista: valor "${w.pista.valor}" não existe para "${w.pista.atributo}"`);
    }
  }
  if (errors.length > 0) return { ok: false, errors };

  const clues = m.testemunhas.map((w) => w.pista);
  const culprit = getCharacter(m.culpado)!;

  for (const [i, clue] of clues.entries()) {
    if (!clueMatches(culprit, clue)) {
      errors.push(`testemunhas.${i}.pista contradiz o culpado (${describeClue(clue)})`);
    }
  }

  const remaining = remainingSuspects(m, clues);
  if (remaining.length !== 1 || remaining[0] !== m.culpado) {
    errors.push(`as pistas juntas deixam ${remaining.length} suspeitos possíveis (${remaining.join(", ") || "nenhum"}); precisa ser só o culpado`);
  }

  for (const [i, clue] of clues.entries()) {
    const left = remainingSuspects(m, [clue]);
    if (left.length === m.suspeitos.length) errors.push(`testemunhas.${i}.pista não elimina nenhum suspeito`);
    if (left.length === 1) errors.push(`testemunhas.${i}.pista sozinha resolve o caso; precisa combinar pistas`);
  }

  return { ok: errors.length === 0, errors };
}
