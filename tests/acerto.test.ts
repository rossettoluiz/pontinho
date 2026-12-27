import test from "node:test";
import assert from "node:assert/strict";
import { resumoDoAcerto } from "../src/lib/resumoAcerto.ts";

const nomes: Record<string, string> = { a: "Ana", b: "Beto", c: "Carla", d: "Davi" };
const pix: Record<string, string> = { a: "ana@email.com" };
const data = new Date(2026, 11, 27);
const resumo = (t: Parameters<typeof resumoDoAcerto>[0]) => resumoDoAcerto(t, (id) => nomes[id], (id) => pix[id] ?? "", data);

test("resumo do acerto junta por quem recebe e traz o Pix uma vez", () => {
  assert.equal(resumo([{ from: "b", to: "a", amount: 5 }, { from: "c", to: "a", amount: 7.5 }]),
    "*Acerto do Pontinho, 27/12/2026*\n\n*Ana recebe R$ 12,50*\nPix: ana@email.com\n- Beto paga R$ 5,00\n- Carla paga R$ 7,50");
});

test("quem recebe sem Pix cadastrado aparece como combinar", () => {
  const texto = resumo([{ from: "b", to: "a", amount: 5 }, { from: "b", to: "d", amount: 10 }]);
  assert.match(texto, /\*Davi recebe R\$ 10,00\*\nPix: combinar com Davi\n- Beto paga R\$ 10,00$/);
  assert.equal(texto.split("Pix:").length, 3);
});
