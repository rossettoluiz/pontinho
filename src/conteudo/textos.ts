// Textos das regras e do FAQ mostrados no app.

export const REGRAS = `# 🃏 Regras do Pontinho

**Objetivo:** o jogo se passa em várias rodadas. Em cada rodada, tente ser o primeiro a se livrar de todas as cartas da mão, formando trincas e sequências — ou, se não conseguir bater, termine com o menor número de pontos possível. Quem acumular **mais de 100 pontos** é eliminado. Vence quem sobrar em jogo.

---

## 1. Preparação

- Sem limite fixo de jogadores.
- O jogo corre no sentido **anti-horário**.
- Usam-se **2 baralhos de 52 cartas** (incluindo os palhaços/jokers).
- Cada jogador recebe **9 cartas**.

![Mesa do jogo](mesa-montada)

---

## 2. A carta virada e os coringas

- **Vira:** a carta revelada no início da rodada.
- A rodada tem sempre **5 coringas**:
  - **Espelho** (1 carta): a carta idêntica à vira — mesmo número e mesmo naipe.
  - **As 4 cartas do número seguinte** ao da vira, na cor correspondente (2 naipes × 2 baralhos).
- **Exemplo:** vira = 6 de copas →
  - Espelho = o outro 6 de copas
  - Os quatro 7 vermelhos (7 de copas (×2), 7 de ouros (×2))
  - Total: 5 coringas nessa rodada.
- Esses 5 coringas só podem ser usados para completar o **meio de uma sequência** (a "gaveta" — veja o item 3). **Não podem** ser usados em trinca.
- Como as 4 cartas do número seguinte (no exemplo, os 7 vermelhos) se tornam coringas, fica impossível usar uma carta "normal" daquele número/cor em qualquer combinação. Por isso existe o **Palhaço** (joker): ele representa especificamente essa carta (ex.: 7 vermelho) e pode ser usado no lugar dela sempre que ela for necessária — em trinca **ou** sequência. Diferente dos outros coringas, ele não é livre: só vale como essa carta específica.
- Se o palhaço ficar na mão no fim da rodada, conta o valor da carta que representa (ex.: 7 pontos) — não o valor padrão de coringa.

![Explicação visual dos coringas e do palhaço](Coringa)

---

## 3. Combinações válidas para descer

### Trinca
3 cartas de **mesmo valor**, naipes diferentes.
- Pode duplicar com outra carta do mesmo valor **se o naipe dela já estiver na trinca**.
- Se você não tiver o naipe que já está na trinca, **não pode** descer essa carta ali — isso formaria uma "quadra", o que não é permitido.
- 🚫 Os coringas (espelho e número seguinte) **não** entram na trinca. Só o Palhaço pode, quando representa a carta específica que falta.

### Sequência (com "gaveta")
3 ou mais cartas **seguidas, do mesmo naipe**. A **gaveta** é a carta do meio que falta para completar a sequência — é aí que o coringa **pode** entrar.

**Exemplo de gaveta:** tenho 2 e 4 de paus → um coringa entra como o 3 de paus.

**Limite da sequência:** ela não pode continuar depois do Ás. Exemplo — "família real": J, Q, K, A é válido, mas não é possível colocar um 2 depois do A para esticar a sequência.

**Sequências não podem ser desmontadas:** uma vez baixada, não é possível "quebrar" uma sequência para reorganizar as cartas (isso não é o jogo de Mexe-Mexe). Exemplo: existe uma sequência 2-3-4-5-6 na mesa e você tem outro 4 igual; você **não pode** quebrá-la em 2-3-4 e 4-5-6.

![Explicação visual de trinca e sequência](Trinca)

---

## 4. Como funciona o turno

1. **Início:** na sua vez, compre 1 carta — do **monte de compra** ou do **topo do lixo (descarte)**, à sua escolha.
2. **Descer as cartas:** você pode baixar suas próprias trincas/sequências, ou completar trincas/sequências que **outros jogadores** já desceram na mesa — mas só pode completar o jogo dos outros depois de já ter descido sua **própria primeira trinca**.
3. **Fim do turno:** sempre descarte uma carta — mesmo nos turnos em que você baixar uma trinca ou sequência.

### Observações importantes

- **Atravessar (furar a fila):** o jogo é dinâmico — acompanhe os descartes de todos. Se o descarte de outro jogador completa uma trinca ou sequência para você, pode pegá-lo fora da sua vez, mesmo sem ter feito sua primeira trinca ainda. Nesse caso (fora da vez), a carta só pode ser usada para descer um jogo formado na sua própria mão — não pode ser usada para completar ou estender um jogo que já esteja na mesa. Além disso, quem atravessa não compra nem descarta, pois não é a vez dela: só desce o jogo correspondente, e o turno segue normalmente até chegar nela.
  - Se mais de um jogador precisar da mesma carta, tem preferência quem estiver **mais próximo na ordem do jogo**.
  - **Importante:** essa restrição vale só para o atravessar. Na sua vez normal, ao comprar do monte ou do lixo, a carta pode ser usada livremente — inclusive para completar ou estender sequências e trincas que já estão na mesa.
- **Se o monte de compra acabar:** embaralha-se novamente o lixo (mantendo os coringas da rodada, sem virar uma nova carta) e forma-se um novo monte, e o jogo continua normalmente.
- **Regra do coringa no fim de jogo:** se um jogador está prestes a ganhar a rodada e ainda tem um coringa na mão, ele pode usá-lo livremente — inclusive em trinca, ou numa sequência sem precisar de gaveta. É uma regra controversa (quebra um pouco a lógica normal), mas existe para priorizar quem vai bater e evitar que ele fique com a pontuação alta de um coringa na mão.

---

## 5. Pontuação (cartas que sobrarem na mão)

| Carta | Pontos |
|---|---|
| Coringa (espelho ou número seguinte) | 20 |
| Palhaço (se não usado) | vale o número que representa (ex.: 7) |
| Ás | 15 |
| Figuras (J, Q, K) | 10 |
| Demais cartas (2 a 10) | valor de face |

> 💡 **Dica:** o jogo é sempre uma corrida entre baixar todas as suas trincas/sequências (e ganhar a rodada) ou, se não der, terminar com o mínimo de pontos possível. Use o "feeling" e a contagem de cartas que já apareceram em jogo — chega um momento em que vale mais a pena se desfazer das cartas de maior valor antes que alguém bata.

---

## 6. Entrada de novos jogadores e fim de jogo

- Ninguém pode bater antes de **todos** jogarem pelo menos 1 vez.
- Quem passar de **100 pontos** perde (estoura).
- **Entrada de novo jogador (opcional):** se o jogo já começou mas teve poucas rodadas, um jogador novo pode entrar, começando com a pontuação igual à do **pior colocado** da mesa.

`;

export const FAQ = `# 🃏 FAQ do Pontinho — Dúvidas Frequentes
---

## Coringas e Palhaço

**1. Posso usar o coringa pra completar uma trinca?**
Não. O coringa (espelho ou número seguinte) só entra na gaveta de uma sequência. Quem pode entrar numa trinca no lugar de uma carta que falta é só o Palhaço — e só como a carta específica que ele representa.

**2. Qual a diferença entre o coringa e o Palhaço?**
O coringa é livre, mas só serve pra gaveta de sequência. O Palhaço é fixo: representa uma carta específica (ex.: 7 vermelho) e pode ser usado tanto em trinca quanto em sequência, sempre no lugar daquela carta.

**3. Quanto vale o coringa ou o Palhaço se ficarem na minha mão no fim da rodada?**
O coringa (espelho ou número seguinte) vale 20 pontos. O Palhaço, se não usado, vale o número da carta que ele representa (ex.: 7 pontos), não os 20 pontos padrão.

**4. Existe alguma situação em que o coringa pode ser usado livremente, até em trinca?**
Sim — a regra do fim de jogo: se você está prestes a bater e ainda tem um coringa na mão, pode usá-lo como quiser (inclusive em trinca, ou numa sequência sem precisar de gaveta).

**5. Se a vira for um Ás, quais são os coringas? E se for um Rei?**
Sim, a lógica se mantém: se a vira for Ás, os coringas do número seguinte são os 2 vermelhos (ou pretos, dependendo da cor do Ás). Se a vira for Rei, o número seguinte é o Ás — que nessa rodada vale como coringa (20 pontos se sobrar na mão) em vez dos 15 pontos normais de Ás.

**6. O que acontece se a carta virada (vira) sair sendo o próprio Palhaço (joker físico)?**
Vira-se outra carta no lugar, e o Palhaço sorteado vai pro meio do baralho (monte de compra), aguardando ser comprado normalmente mais tarde.

---

## Trincas e Sequências

**7. Posso duplicar mais de uma carta na mesma trinca?**
Sim, desde que o naipe já esteja representado na trinca. Como são dois baralhos, é possível ter, por exemplo, dois 7 de copas na mesma trinca.

**8. Posso desmontar uma sequência que já está na mesa pra reorganizar as cartas?**
Não. Uma sequência baixada não pode ser quebrada ou reorganizada (não é Mexe-Mexe). Ex.: se há 2-3-4-5-6 na mesa e você tem outro 4, não dá pra separar em 2-3-4 e 4-5-6.

**9. Numa sequência J-Q-K-A, posso continuar e colocar um 2 depois do Ás?**
Não. A sequência se encerra no Ás.

**10. O Ás pode abrir uma sequência (A-2-3), além de fechar (J-Q-K-A)?**
Sim, o Ás serve nas duas pontas: pode finalizar uma sequência (depois do K) e também abrir uma (antes do 2).

---

## Turno, compra e descarte

**11. O que é "atravessar" (furar a fila)?**
É pegar o descarte de outro jogador fora da sua vez, quando aquela carta completa uma trinca ou sequência que está pronta na sua própria mão — mesmo que você ainda não tenha feito sua primeira trinca.

**12. Posso atravessar pra completar o jogo de outro jogador (que já está na mesa)?**
Não. Atravessar só vale pra descer uma combinação que é sua, formada com cartas da sua própria mão. Pra adicionar carta no jogo dos outros (que já está na mesa), você precisa ter feito sua própria primeira trinca, e a carta precisa vir de uma compra normal (do monte ou do lixo, na sua vez) — não de um atravessar.

**13. Posso usar uma carta do lixo (descarte) pra completar ou estender um jogo que já está na mesa?**
Depende de como você pegou a carta:
- **Na sua vez normal** (comprando do monte ou do lixo): sim, pode usar livremente — inclusive para completar ou estender uma sequência ou trinca que já está na mesa, se tiver o número seguinte.
- **Atravessando fora da vez:** não. Nesse caso, a carta só pode ser usada para descer um jogo (trinca ou sequência) formado inteiramente na sua própria mão — não pode ser usada pra completar ou estender um jogo que já está na mesa.
*Exemplo do atravessar: na mesa há a sequência 3-4-5 de copas e você tem um 7 de copas na mão. Se alguém descartar o 6 de copas, você não pode atravessar pra pegá-lo, encaixar na mesa depois do 5 e emendar seu 7 — essa jogada só vale se vier de uma compra normal, na sua vez.*

**14. Quem atravessa (fura a fila) também descarta no final, como se fosse a vez dela?**
Não. Quem atravessa nunca descarta — não é a vez dela, então ela só desce o jogo correspondente. O turno só inclui descarte quando realmente chega a vez normal daquele jogador, seguindo a ordem do jogo.

**15. Na minha vez normal, posso escolher comprar do monte OU do lixo (descarte)?**
Sim. Quando for sua vez, você pode comprar do monte de compra ou pegar a carta do topo do lixo — a escolha é livre.

**16. O que acontece se o monte de compra acabar?**
Embaralha-se novamente o lixo (mantendo os coringas da rodada — não se vira uma nova carta), formando um novo monte de compra, e o jogo continua normalmente.

---

## Pontuação e fim de jogo

**17. É possível bater sem precisar descartar no final?**
Sim. Se as combinações que você baixar fecharem sua mão exatamente (zero cartas sobrando), você bate sem precisar descartar.

---`;
