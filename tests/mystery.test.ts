import { describe, expect, it } from "vitest";
import { CHARACTERS, LOCATIONS, isValidValue } from "../shared/catalog";
import { validateMystery, type Mystery } from "../shared/mystery";
import { SAMPLE_MYSTERY } from "../shared/sample-mystery";

const clone = (): Mystery => structuredClone(SAMPLE_MYSTERY);

describe("catálogo", () => {
  it("todo personagem tem atributos válidos e lugares existentes", () => {
    const locs = new Set<string>(LOCATIONS.map((l) => l.id));
    for (const c of CHARACTERS) {
      for (const [attr, value] of Object.entries(c.attributes)) expect(isValidValue(attr, value)).toBe(true);
      for (const l of c.locations) expect(locs.has(l)).toBe(true);
    }
  });

  it("não há dois personagens visualmente idênticos", () => {
    const keys = CHARACTERS.map((c) => JSON.stringify(c.attributes));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("validateMystery", () => {
  it("aceita o mistério de exemplo", () => {
    expect(validateMystery(SAMPLE_MYSTERY)).toEqual({ ok: true, errors: [] });
  });

  it("rejeita id fora do catálogo", () => {
    const m = clone() as unknown as { culpado: string };
    m.culpado = "ninja_inventado";
    expect(validateMystery(m).ok).toBe(false);
  });

  it("rejeita personagem em lugar não permitido", () => {
    const m = clone();
    m.suspeitos[0] = { personagem: "ronin_daisuke", local: "templo" };
    expect(validateMystery(m).errors.join()).toMatch(/não pode estar em templo/);
  });

  it("rejeita caso com mais de uma solução", () => {
    const m = clone();
    // "kasa" + "não usava branco" deixa Daisuke e Tetsu.
    m.testemunhas[1]!.pista = { atributo: "cor_roupa", valor: "branco", negado: true };
    expect(validateMystery(m).errors.join()).toMatch(/deixam 2 suspeitos/);
  });

  it("rejeita pista que contradiz o culpado", () => {
    const m = clone();
    m.testemunhas[0]!.pista = { atributo: "cabeca", valor: "eboshi", negado: false };
    expect(validateMystery(m).errors.join()).toMatch(/contradiz o culpado/);
  });

  it("rejeita pista que resolve sozinha", () => {
    const m = clone();
    m.testemunhas[0]!.pista = { atributo: "oficio", valor: "trabalhador", negado: false };
    expect(validateMystery(m).errors.join()).toMatch(/sozinha resolve/);
  });

  it("rejeita valor que não pertence ao atributo", () => {
    const m = clone();
    m.testemunhas[0]!.pista = { atributo: "cabeca", valor: "espada", negado: false };
    expect(validateMystery(m).errors.join()).toMatch(/não existe para/);
  });

  it("rejeita personagem repetido", () => {
    const m = clone();
    m.testemunhas[0]!.personagem = "pescador_tetsu";
    m.testemunhas[0]!.local = "ponte";
    expect(validateMystery(m).errors.join()).toMatch(/mais de uma vez/);
  });
});
