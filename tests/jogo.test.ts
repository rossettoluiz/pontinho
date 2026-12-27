import test from "node:test";
import assert from "node:assert/strict";
import {
  criarPartida, registrarRodada, desfazerUltimaRodada, reordenar, quemEmbaralha, entrarNaPartida,
  lancamentosDaPartida, totalDeQuadrados, calcularSaldos, calcularTransferencias, emJogo, historicoDoJogador,
  ordemAPartirDoVencedor,
} from "../src/lib/jogo.ts";
import type { Partida } from "../src/tipos.ts";

const nova = (ids = ["a", "b", "c", "d"], apostada = true) => criarPartida(ids, { apostada, valor: 5 });
const jogar = (m: Partida, pontos: Record<string, number>, bateu: string) => registrarRodada(m, pontos, bateu).partida;

test("a vez de embaralhar segue a ordem da mesa e dá a volta", () => {
  let m = nova();
  const vez = [quemEmbaralha(m)];
  for (let i = 0; i < 5; i++) { m = jogar(m, { a: 0, b: 1, c: 1, d: 1 }, "a"); vez.push(quemEmbaralha(m)); }
  assert.deepEqual(vez, ["a", "b", "c", "d", "a", "b"]);
});

test("eliminado não embaralha", () => {
  const m = jogar(nova(), { a: 0, b: 101, c: 1, d: 1 }, "a");
  assert.equal(quemEmbaralha(m), "c");
});

test("quem embaralhou pode ser eliminado na própria rodada", () => {
  const m = jogar(nova(), { a: 101, b: 0, c: 1, d: 1 }, "b");
  assert.equal(quemEmbaralha(m), "b");
});

test("100 pontos continua no jogo, 101 estoura", () => {
  const { partida, eliminados } = registrarRodada(nova(), { a: 0, b: 100, c: 101, d: 1 }, "a");
  assert.deepEqual(eliminados, [{ playerId: "c", score: 101 }]);
  assert.equal(partida.participants[1].eliminated, false);
});

test("mudar a ordem não muda a vez, só quem vem depois", () => {
  let m = jogar(nova(), { a: 0, b: 1, c: 1, d: 1 }, "a");
  m = reordenar(m, ["b", "d", "a", "c"]);
  assert.equal(quemEmbaralha(m), "b");
  m = jogar(m, { a: 0, b: 1, c: 1, d: 1 }, "a");
  assert.equal(quemEmbaralha(m), "d");
});

test("reordenar mantém pontos e eliminados", () => {
  let m = jogar(nova(), { a: 0, b: 101, c: 7, d: 9 }, "a");
  m = reordenar(m, ["d", "c", "a"]);
  assert.deepEqual(m.participants.map((p) => [p.playerId, p.score]), [["d", 9], ["b", 101], ["c", 7], ["a", 0]]);
});

test("corrigir rodada devolve o estado anterior, inclusive eliminação e fim de jogo", () => {
  const antes = jogar(nova(["a", "b"]), { a: 0, b: 90 }, "a");
  const fim = jogar(antes, { a: 0, b: 50 }, "a");
  assert.equal(fim.status, "finished");
  const volta = desfazerUltimaRodada(fim);
  assert.deepEqual(volta, antes);
  const certo = jogar(volta, { a: 0, b: 5 }, "a");
  assert.equal(certo.status, "active");
  assert.equal(certo.participants[1].score, 95);
});

test("corrigir não mexe em quem entrou depois da rodada", () => {
  let m = jogar(nova(), { a: 0, b: 30, c: 1, d: 1 }, "a");
  m = entrarNaPartida(m, "e");
  assert.equal(m.participants[4].score, 30);
  const c = jogar(desfazerUltimaRodada(m), { a: 0, b: 20, c: 1, d: 1 }, "a");
  assert.equal(c.participants[4].score, 30);
  assert.equal(historicoDoJogador(c, "e").length, 0);
});

test("com aposta gera lançamentos que somam zero; sem aposta não gera nada", () => {
  const pts = { a: 0, b: 101, c: 101, d: 101 };
  const com = lancamentosDaPartida(jogar(nova(), pts, "a"));
  assert.equal(com.find((l) => l.playerId === "a")?.amount, 15);
  assert.equal(com.reduce((s, l) => s + l.amount, 0), 0);
  assert.equal(calcularTransferencias(calcularSaldos(com)).length, 3);
  assert.deepEqual(lancamentosDaPartida(jogar(nova(undefined, false), pts, "a")), []);
});

test("na partida seguinte, quem venceu embaralha e a roda é a mesma", () => {
  const fim = jogar(nova(), { a: 101, b: 101, c: 0, d: 101 }, "c");
  assert.deepEqual(ordemAPartirDoVencedor(fim), ["c", "d", "a", "b"]);
  const outra = criarPartida(["a", "b", "c", "d"], { apostada: true, valor: 5 }, fim.winnerId!);
  assert.equal(quemEmbaralha(outra), "c");
  assert.equal(quemEmbaralha(jogar(outra, { a: 0, b: 1, c: 1, d: 1 }, "a")), "d");
});

test("quadradinhos: mínimo 5 e sempre um livre", () => {
  assert.deepEqual([0, 4, 5, 9].map(totalDeQuadrados), [5, 5, 6, 10]);
});

test("partida salva pela versão antiga continua funcionando", () => {
  const antiga: Partida = {
    id: "x", date: 1, betValue: 5, status: "active",
    participants: ["a", "b", "c"].map((playerId) => ({ playerId, score: 10, eliminated: false, lateEntry: false })),
    rounds: [{ id: "r", number: 1, scores: { a: "10", b: "10", c: "10" }, date: 1 }],
  };
  assert.equal(quemEmbaralha(antiga), "b");
  assert.equal(desfazerUltimaRodada(antiga).participants[0].score, 0);
});

test("2.000 partidas sorteadas terminam certo", () => {
  for (let k = 0; k < 2000; k++) {
    const ids = ["a", "b", "c", "d", "e", "f", "g", "h"].slice(0, 2 + (k % 7));
    let m = nova(ids);
    while (m.status === "active") {
      const vivos = emJogo(m).map((p) => p.playerId);
      const vez = quemEmbaralha(m)!;
      assert.ok(vivos.includes(vez));
      const bateu = vivos[Math.floor(Math.random() * vivos.length)];
      const pts = Object.fromEntries(vivos.map((id) => [id, id === bateu ? 0 : Math.floor(Math.random() * 60)]));
      const antes = m;
      m = jogar(m, pts, bateu);
      assert.deepEqual(desfazerUltimaRodada(m).participants, antes.participants);
      if (k % 3 === 0 && m.status === "active") m = reordenar(m, emJogo(m).map((p) => p.playerId).reverse());
      for (const p of m.participants) {
        assert.equal(p.score, historicoDoJogador(m, p.playerId).reduce((s, h) => s + h.pontos, 0));
      }
      assert.ok(m.rounds.length < 500);
    }
    assert.ok(m.winnerId);
    assert.equal(emJogo(m).length, 1);
    assert.equal(lancamentosDaPartida(m).reduce((s, l) => s + l.amount, 0), 0);
  }
});
