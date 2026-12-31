# SPEC: especificação do jogo

> **Status:** rascunho, em brainstorming. **Nada de código ainda.**
> Legenda: ✅ decidido · 💡 sugestão (falta aprovar) · ❓ em aberto

"SPEC" (especificação) é o documento que descreve o que o jogo faz e como se comporta.

## 1. Ideia central

Um jogo de navegador no estilo *mystery dungeon* (masmorra misteriosa: você explora andares gerados na hora, em grade, por turnos), usando regras, personagens e mundos inspirados em D&D.

## 2. O que já está decidido ✅

- Roda no navegador.
- Estilo *mystery dungeon*.
- Regras de D&D 5.5e (a revisão de 2024 das regras), priorizando o conteúdo livre.
- O jogador escolhe espécie (o antigo "raça") e classe e distribui atributos como no D&D 5.5e.
- Durante as missões dá para **resgatar e recrutar** personagens de várias espécies e classes.
- Existe uma **história com progressão**.
- Masmorras **aleatórias**, mas fiéis ao cenário, com monstros que fazem sentido nele.
- O código só começa depois que este documento for aprovado.

## 3. Conteúdo livre: o que podemos usar

A base é o **SRD 5.2.1** (*System Reference Document*, o "pacote de regras grátis" oficial do D&D), liberado sob **CC-BY-4.0** (licença que deixa usar, até comercialmente, desde que se dê o crédito).

| Item | O que tem no SRD |
|---|---|
| Classes (12) | Bárbaro, Bardo, Bruxo, Clérigo, Druida, Feiticeiro, Guardião, Guerreiro, Ladino, Mago, Monge, Paladino. Uma subclasse cada |
| Espécies (9) | Anão, Draconato, Elfo, Gnomo, Golias, Humano, Orc, Pequenino, Tiferino |
| Antecedentes (4) | Acólito, Criminoso, Sábio, Soldado (a história do personagem antes da aventura) |
| Também | Magias, equipamentos, itens mágicos, monstros, talentos |

**Cuidados (importante):**

- Cenários e personagens famosos (Forgotten Realms, Baldur's Gate, Drizzt etc.) **não são livres**. Beholder e devorador de mentes também não.
- O nome do jogo não deve usar "D&D" nem "Dungeons & Dragons" (são marcas registradas).
- O jogo precisa mostrar o crédito abaixo (conferir com o PDF oficial antes de publicar):

> This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

💡 **Criar um mundo original nosso**, usando as regras do SRD. É seguro juridicamente e dá liberdade para a história.

## 4. Criação de personagem

Regras do 5.5e:

1. Escolher a **classe**.
2. Escolher o **antecedente**: é ele que dá o bônus nos atributos (+2 e +1, ou +1, +1 e +1) e um talento inicial.
3. Escolher a **espécie**: dá habilidades especiais, sem bônus de atributo.
4. Definir os 6 **atributos** (Força, Destreza, Constituição, Inteligência, Sabedoria, Carisma) por um destes métodos: valores prontos (15, 14, 13, 12, 10, 8), compra por pontos (27 pontos) ou rolagem (4 dados de 6 lados, descartando o menor).

## 5. Exploração e combate 💡

| Opção | Como funciona | Prós | Contras |
|---|---|---|---|
| **A. Híbrido** (recomendada) | Explora passo a passo, estilo mystery dungeon. Ao ver inimigos, entra em turnos de D&D (iniciativa, movimento, ação, ação bônus) | Fiel ao D&D e rápido fora de combate | Precisa construir dois modos |
| B. Mystery dungeon puro | Cada passo seu é um passo dos inimigos; D&D só nos cálculos | Muito ágil | Perde ação bônus, reações e boa parte das classes |
| C. Tático total | Tudo em turnos de D&D, sempre | O mais fiel | Explorar fica lento e cansativo |

## 6. Ciclo do jogo 💡

1. **Vila-base:** mural de missões, loja, descanso, gestão da equipe.
2. **Missão:** resgatar alguém, buscar item, derrotar chefe ou avançar a história.
3. **Masmorra:** vários andares aleatórios, com armadilhas, tesouros e um lugar para descanso curto.
4. **Volta:** experiência, ouro, novos recrutas e a história avança.

## 7. Equipe e recrutamento 💡

- Grupo ativo de até 4 (o herói e 3 companheiros); os outros ficam na vila.
- Resgatados podem querer entrar no grupo; alguns são personagens da história, outros são gerados na hora.
- Companheiros agem sozinhos, com ordens simples (atacar, seguir, esperar), e você pode assumir o controle no combate.

## 8. Geração das masmorras 💡

Cada **cenário** define: visual, formato das salas, lista de monstros por nível de dificuldade, chefes, armadilhas e tesouros. O sorteio só usa o que pertence ao cenário.

Exemplos: cripta antiga (esqueletos, zumbis, carniçais), caverna de goblins (goblins, lobos), floresta sombria (aranhas, feras).

## 9. Primeira versão jogável 💡

"MVP" (a menor versão que já dá para jogar e se divertir):

- 4 classes (Guerreiro, Ladino, Clérigo, Mago) e 4 espécies (Humano, Anão, Elfo, Pequenino).
- Níveis 1 a 3.
- 1 vila, 1 cenário (cripta), 3 andares e 1 chefe.
- Recrutamento de 2 ou 3 companheiros.
- Progresso salvo no próprio navegador.

O resto do conteúdo entra depois, em etapas.

## 10. Tecnologia ❓

Será decidida depois que as regras do jogo estiverem fechadas.

## 11. Perguntas em aberto ❓

1. Combate: opção A, B ou C?
2. Para quem é o jogo (você, amigos, público) e há intenção de ganhar dinheiro?
3. Celular, computador ou os dois?
4. Mundo original? Qual o tom (heroico, sombrio, engraçado)?
5. Visual: pixel art (desenho em quadradinhos, estilo retrô), 2D desenhado ou 3D?
6. Ao cair na masmorra, o que se perde?
7. O nível se mantém entre missões? (💡 sim, como no D&D)
8. Fome e itens não identificados (clássicos do gênero): entram?
9. Idioma: só português ou também inglês?
10. Qual é a premissa da história?
