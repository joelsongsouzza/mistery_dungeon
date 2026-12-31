# SPEC: especificação do jogo

> **Status:** aprovado. Plano de construção em `docs/superpowers/plans/`.
> Legenda: ✅ decidido · 💡 sugestão (falta aprovar) · ❓ em aberto

"SPEC" (especificação) é o documento que descreve o que o jogo faz e como se comporta.

## 1. Ideia central

Um jogo de navegador no estilo *mystery dungeon* (masmorra misteriosa: você explora andares gerados na hora, em grade, por turnos), usando regras, personagens e mundos inspirados em D&D.

## 2. O que já está decidido ✅

- Roda no navegador, no **celular e no computador**.
- Estilo *mystery dungeon*, com exploração e combate no **modo mystery dungeon puro** (seção 5).
- Regras de D&D 5.5e (a revisão de 2024 das regras).
- Objetivo: **todas as classes e o máximo de subclasses** e antecedentes.
- Dá para **adicionar conteúdo personalizado** (Unearthed Arcana, homebrew etc.).
- **Projeto pessoal**, sem intenção de ganhar dinheiro.
- Mundo: **Forgotten Realms** (cenário oficial de D&D, o mesmo de Baldur's Gate).
- Tom **heroico e sombrio**.
- Visual em **pixel art** no estilo *Pokémon Mystery Dungeon*.
- Personalização básica: **nome, gênero e cabelo**, além de classe, subclasse, espécie etc.
- O equipamento usado **aparece no personagem**.
- Dá para **resgatar e recrutar** personagens. Aliados têm **permadeath** (morreu, não volta).
- Ao cair na masmorra, perde-se **ouro** (por enquanto).
- O **nível se mantém** entre missões.
- Tem **fome** e **itens não identificados**.
- Idiomas: **português e inglês**.
- Existe uma **história com progressão**, com a premissa **Os Desaparecidos** (seção 6.1).
- Masmorras **aleatórias**, mas fiéis ao cenário.
- O código só começa depois que este documento for aprovado.

## 3. Conteúdo: o que vem no jogo e o que você adiciona

### 3.1 Vem no jogo (conteúdo livre)

A base é o **SRD 5.2.1** (*System Reference Document*, o "pacote de regras grátis" oficial do D&D), sob **CC-BY-4.0** (licença que deixa usar desde que se dê o crédito).

| Item | O que tem de graça |
|---|---|
| Classes (12) | Bárbaro, Bardo, Bruxo, Clérigo, Druida, Feiticeiro, Guardião, Guerreiro, Ladino, Mago, Monge, Paladino |
| Subclasses (12) | Uma por classe |
| Espécies (9) | Anão, Draconato, Elfo, Gnomo, Golias, Humano, Orc, Pequenino, Tiferino |
| Antecedentes (4) | Acólito, Criminoso, Sábio, Soldado |
| Também | Magias, equipamentos, itens mágicos, monstros, talentos |

### 3.2 Você adiciona (pacotes de conteúdo) ✅

Um **pacote de conteúdo** é um arquivo que você importa no jogo para acrescentar coisas. É por ele que entram:

- O resto do *Livro do Jogador* de 2024 que você tiver (ele traz 4 subclasses por classe, 16 antecedentes e a espécie Aasimar).
- O Artífice (classe que não está no SRD).
- *Unearthed Arcana* (material de teste da Wizards) e homebrew (conteúdo criado por fãs).

Como funciona ✅:

- Pode adicionar: classes, subclasses, espécies, antecedentes, talentos, magias, itens e monstros.
- Importa um arquivo ou preenche um formulário dentro do jogo.
- Fica salvo **só no seu navegador**, com opção de exportar e importar (para passar do computador ao celular).
- Efeitos comuns (dano extra, cura, bônus, condições) funcionam só com o arquivo. Uma mecânica totalmente nova pode precisar de código.

### 3.3 Regra de segurança ✅

O repositório no GitHub é **público**. Então texto e arte que não são livres **nunca** vão para o repositório: ficam nos seus pacotes, na pasta `conteudo-privado/` (que o Git ignora) ou no navegador.

### 3.4 Mundo de D&D

Os mundos oficiais não são livres como o SRD. A **Política de Conteúdo de Fã** da Wizards permite material de fã gratuito usando a propriedade deles, sem logos e sem copiar textos, com este tipo de aviso (conferir a redação na [página oficial](https://company.wizards.com/en/legal/fancontentpolicy)):

> [Nome do jogo] is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

Não há confirmação de que a política cubra jogos com clareza. Para uso pessoal o risco é baixo; divulgar o jogo exigiria rever isso.

### 3.5 Crédito obrigatório do SRD

> This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

## 4. Criação de personagem ✅

1. Escolher a **classe** (a **subclasse** vem no nível 3).
2. Escolher o **antecedente**: dá o bônus nos atributos (+2 e +1, ou +1, +1 e +1) e um talento inicial.
3. Escolher a **espécie**: dá habilidades especiais, sem bônus de atributo.
4. Definir os 6 **atributos** (Força, Destreza, Constituição, Inteligência, Sabedoria, Carisma): valores prontos (15, 14, 13, 12, 10, 8), compra por pontos (27 pontos) ou rolagem (4 dados de 6 lados, descartando o menor).
5. Personalizar **nome, gênero e cabelo** (estilo e cor). Também tom de pele.

A aparência é montada em **camadas** (corpo, cabelo, armadura, arma, escudo), então o que está equipado aparece no sprite (o desenho do personagem).

## 5. Exploração e combate: mystery dungeon puro ✅

Cada passo ou ação sua é um turno; depois os inimigos agem. Não há tela separada de combate.

O combate segue o **Pokémon Mystery Dungeon**:

- O botão **Atacar** golpeia para onde o herói está virado; se não houver ninguém ali, ele vira para um inimigo vizinho. Sem vizinho, golpeia o ar e gasta o turno.
- Andar contra um inimigo não ataca: só vira o herói para ele.
- Cada inimigo, no turno dele, **anda ou ataca**, nunca os dois.
- Todo golpe tem animação; quem é acertado pisca, treme e mostra o dano.

Tradução das regras de D&D para esse ritmo ✅:

| Regra do D&D | No jogo |
|---|---|
| Movimento e ação | Por turno, você **anda 1 quadrado ou faz 1 ação** |
| Ação bônus | Uma por turno, **de graça**, junto do passo ou da ação |
| Reação e ataque de oportunidade | **Não existem**, como no Pokémon Mystery Dungeon |
| Iniciativa | **Não existe**: você age e depois cada inimigo age uma vez |
| Deslocamento | Quem é mais rápido ganha um passo extra de tempos em tempos |
| Duração em rodadas | 1 turno do jogo = 1 rodada |
| Testes, ataques, dano | Rolados normalmente, com registro na tela |
| Descanso curto | Em salas seguras da masmorra |
| Descanso longo | Na vila |

## 6. Ciclo do jogo ✅

1. **Vila-base:** mural de missões, loja, descanso, gestão da equipe.
2. **Missão:** resgatar alguém, buscar item, derrotar chefe ou avançar a história.
3. **Masmorra:** vários andares aleatórios, com armadilhas, tesouros e um lugar para descanso curto.
4. **Volta:** experiência, ouro, novos recrutas e a história avança.

## 6.1 História: Os Desaparecidos ✅

Masmorras que mudam de forma estão engolindo pessoas em Forgotten Realms. Você lidera uma companhia de resgate. Isso explica por que cada masmorra é diferente, e por que há gente para resgatar e recrutar.

- **Região:** a vila-base é **Phandalin**, um povoado de fronteira na Costa da Espada, perto de Neverwinter.
- **Vilão (criado por nós):** **o Arquiteto**, um lich (mago morto-vivo) do antigo império mágico de Netheril. Ele quer reerguer sua cidade voadora, e as masmorras são o mecanismo: cada pessoa engolida vira combustível.
- **Mistério:** as masmorras são montadas com as lembranças dos desaparecidos, por isso mudam de forma.

| Capítulo | Níveis | Cenário | O que acontece |
|---|---|---|---|
| 1. A Cripta que Respira (primeira versão) | 1 a 3 | Cripta sob Phandalin | Moradores somem; o chefe carrega um fragmento netherês |
| 2. A Floresta sem Saída | 4 a 6 | Floresta de Neverwinter | Uma expedição inteira desaparece |
| 3. As Minas Famintas | 7 a 9 | Montanhas da Espada | Descobre-se quem é o Arquiteto |
| 4. A Cidade que Quer Voar | 10 ou mais | Ruína voadora de Netheril | Confronto final |

## 7. Equipe e recrutamento ✅

- Grupo ativo de até 4 (o herói e 3 companheiros); os outros ficam na vila.
- Resgatados podem querer entrar no grupo; alguns são da história, outros são gerados na hora.
- Companheiros agem sozinhos, com ordens simples (atacar, seguir, esperar), e você pode assumir o controle.
- **Permadeath:** aliado que morre não volta.
- "Morrer" segue o D&D: a 0 de vida o aliado fica caído e faz testes contra a morte. Dá tempo de salvar com cura; com 3 falhas, morre de vez.
- **Ressurreição:** Revivificar funciona como no D&D: só até 1 minuto depois da morte (10 turnos) e gastando um diamante de 300 peças de ouro ou mais.

## 7.1 Fome e itens ✅

- **Fome:** diminui enquanto você explora; sem comida, o personagem sofre penalidades.
- **Itens não identificados:** você só sabe o que são ao identificar (magia, loja ou usando no risco).

## 8. Geração das masmorras ✅

Cada **cenário** define: visual, formato das salas, lista de monstros por dificuldade, chefes, armadilhas e tesouros. O sorteio só usa o que pertence ao cenário.

Exemplos: cripta antiga (esqueletos, zumbis, carniçais), caverna de goblins (goblins, lobos), floresta sombria (aranhas, feras).

## 9. Primeira versão jogável ✅

"MVP" (a menor versão que já dá para jogar e se divertir):

- 4 classes (Guerreiro, Ladino, Clérigo, Mago) e 4 espécies (Humano, Anão, Elfo, Pequenino).
- Níveis 1 a 3.
- 1 vila, 1 cenário (cripta), 3 andares e 1 chefe.
- Recrutamento de 2 ou 3 companheiros.
- Progresso salvo no próprio navegador, com **exportar e importar arquivo** para passar entre celular e computador.

Regra da casa na primeira fatia jogável: descer a escada vale como descanso e restaura os PV e o Retomar o Fôlego.

Depois, em etapas: todas as classes, pacotes de conteúdo, novos cenários e história. O jogo já nasce preparado para receber pacotes.

## 9.1 Visual ✅

Usar uma coleção de pixel art livre em camadas, como a **LPC** (*Liberated Pixel Cup*), que já permite trocar cabelo, armadura e arma. Ressalva: ela anda em 4 direções (o *Pokémon Mystery Dungeon* usa 8) e algumas espécies exigiriam arte extra. Os desenhos do Pokémon não podem ser usados.

## 10. Tecnologia ✅

- **TypeScript** (o JavaScript, linguagem dos navegadores, com verificação de erros).
- **Phaser** (motor, um kit pronto, para jogos 2D no navegador).
- Publicar de graça na Netlify ou Vercel (serviços de hospedagem) e deixar o jogo **instalável no celular** (PWA, um site que funciona como aplicativo).

## 11. Regras definidas na revisão final ✅

1. **Herói cai a 0 de vida:** faz testes contra a morte como os aliados, e eles podem curá-lo. Se falhar 3 vezes ou o grupo todo cair, a missão acaba: ele volta à vila sem o ouro. Aliados ainda de pé voltam junto; os caídos fazem os testes até se salvar ou morrer.
2. **Primeira versão:** já inclui fome, itens não identificados e os dois idiomas.
3. **Visual:** usar a coleção LPC, com 4 direções (seção 9.1).
4. **Extras:** dá para escolher o tom de pele (seção 4), e o conteúdo próprio entra por arquivo ou formulário (seção 3.2).
