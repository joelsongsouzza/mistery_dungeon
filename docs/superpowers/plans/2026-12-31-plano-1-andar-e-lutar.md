# Plano 1: andar e lutar na cripta

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

## Em palavras simples

No fim deste plano você abre um link no celular ou no computador, controla um guerreiro numa cripta sorteada, luta contra esqueletos e zumbis com dados de D&D e desce 3 andares. Os desenhos ainda são **provisórios** (formas simples em pixel).

Planos seguintes: **2** criação de personagem e visual LPC; **3** vila, missões, equipe e permadeath; **4** fome, itens, ouro e exportar/importar; **5** capítulo 1 e chefe; **6** pacotes de conteúdo e demais classes.

---

**Goal:** primeira fatia jogável: explorar e combater por turnos numa cripta gerada.

**Architecture:** regras, masmorra e turnos em TypeScript puro (sem Phaser), testados com Vitest. O Phaser só desenha o estado e transforma teclado/toque em `Action`.

**Tech Stack:** TypeScript 7, Phaser 4.3, Vite 8, Vitest 5, vite-plugin-pwa 2, @playwright/test 1.66, Node 22. Phaser 4 é recente: conferir a documentação instalada em `node_modules/phaser` antes de usar uma API.

**Spec:** `SPEC.md`

## Global Constraints

- Funciona no celular e no computador; instalável (PWA).
- Português e inglês: nenhum texto visível fica fixo no código, tudo passa por `t()`.
- Só conteúdo do SRD 5.2.1 ou nosso no repositório (público). Sem "D&D" no nome do jogo.
- A tela mostra o crédito do SRD e o aviso de Conteúdo de Fã (SPEC 3.4 e 3.5, texto copiado sem mudar, com "Mystery Dungeon" como nome).
- Por turno: anda 1 quadrado **ou** faz 1 ação. Ação bônus: 1 por turno, de graça. Reação automática, com liga/desliga.
- `src/rules`, `src/dungeon`, `src/game` e `src/i18n` não importam Phaser. Todo sorteio usa o `Rng` recebido, nunca `Math.random` (exceto a semente inicial).

## Review Focus

1. Teclas ou toques repetidos durante uma animação: não podem acumular turnos (Task 5).
2. Girar o celular ou redimensionar a janela: mapa e botões continuam visíveis (Task 5).
3. Diagonal entre duas paredes: não atravessa a quina (Task 2).
4. Comandos depois da derrota ou vitória: ignorados (Task 4).
5. Navegador em outro idioma (ex.: `fr-FR`): abre em inglês (Task 5).

---

### Task 1: Projeto, dados e combate

**Files:** Create `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore` (acrescentar `node_modules/`, `dist/`), `src/rules/{types,rng,dice,abilities,combat}.ts`, `src/data/srd/{hero,monsters}.ts`. Test `tests/rules.test.ts`.

**Interfaces (Produces):**
- `Pos = {x:number; y:number}`; `DamageType = 'slashing'|'piercing'|'bludgeoning'|'radiant'`
- `Creature = {id; kind:'hero'|'skeleton'|'zombie'; pos; hp; maxHp; ac; speed; initiativeBonus; conSave; attack:{bonus; dice:[number,number]; mod; type:DamageType}; vulnerabilities:DamageType[]; undeadFortitude:boolean; movement:number; reactionUsed:boolean; alerted:boolean}`
- `Rng = {int(min:number,max:number):number}`; `createRng(seed:number):Rng`
- `roll(rng,count,sides):number`; `d20(rng,mode?:'normal'|'adv'|'dis'):number`
- `modifier(score):number`; `proficiencyBonus(level):number`
- `resolveAttack(rng,attacker,target):{roll:number;hit:boolean;crit:boolean;damage:number}` (não altera o alvo)
- `applyDamage(rng,target,amount,type,crit):{fortitude:boolean}`
- `createHero(pos):Creature`; `createMonster(kind,id,pos):Creature`

**Valores:**

| | CA | PV | Desl. | Inic. | Salv. Con | Ataque | Extra |
|---|---|---|---|---|---|---|---|
| Herói (Humano Guerreiro 1: For 17, Des 14, Con 14, Int 8, Sab 12, Car 10; espada longa e escudo) | 18 | 12 | 30 | +2 | +4 | +5, 1d8+3 cortante | |
| Esqueleto | 14 | 13 | 30 | +3 | +2 | +5, 1d6+3 perfurante | vulnerável a concussão |
| Zumbi | 8 | 15 | 20 | -2 | +3 | +3, 1d8+1 concussão | Undead Fortitude |

Ataque: 1 natural erra; 20 natural acerta e dobra os dados (não o modificador). Vulnerável: dano dobrado. Undead Fortitude: ao chegar a 0, salvaguarda de Con com CD `5 + dano`; sucesso deixa com 1 PV; não vale para dano radiante nem crítico.

- [ ] **Step 1:** criar o projeto (`npm init`, instalar dependências, scripts `dev`, `build` = `tsc --noEmit && vite build`, `test` = `vitest run`) com TypeScript `strict`.
- [ ] **Step 2:** escrever testes, usando um `Rng` falso que devolve uma fila de valores:
  `modifier(17) === 3`, `modifier(8) === -1`, `proficiencyBonus(1) === 2`, `proficiencyBonus(5) === 3`;
  natural 20 com herói contra zumbi (dados 8,8) → `{hit:true,crit:true,damage:19}`;
  natural 1 → `hit:false`; total igual à CA → acerta;
  esqueleto levando 4 de concussão perde 8;
  zumbi com 3 PV levando 3 cortante e salvaguarda 20 → `hp === 1`; com dano radiante → `hp === 0`;
  `createRng(42)` gera a mesma sequência duas vezes.
- [ ] **Step 3:** `npm test` → falha (módulos inexistentes).
- [ ] **Step 4:** implementar.
- [ ] **Step 5:** `npm test` → passa; `npx tsc --noEmit` sem erros.
- [ ] **Step 6:** commit `feat: regras básicas de combate`.

### Task 2: Gerador da cripta

**Files:** Create `src/dungeon/{types,generate,grid}.ts`. Test `tests/dungeon.test.ts`.

**Interfaces:**
- Consumes: `Rng`, `Pos`.
- Produces: `Floor = {width; height; tiles:('wall'|'floor')[][] /* [y][x] */; rooms:{x;y;w;h}[]; start:Pos; stairs:Pos}`; `generateFloor(rng,width=32,height=24):Floor`; `canStep(floor,from,dir):boolean`; `lineOfSight(floor,a,b):boolean`; `nextStep(floor,from,to,blocked:Pos[]):Pos|null`; `distance(a,b):number` (Chebyshev).

4 a 7 salas sem sobreposição, ligadas em sequência por corredores de 1 quadrado; `start` na primeira, `stairs` na última. Diagonal só se os dois vizinhos ortogonais forem chão.

- [ ] **Step 1:** testes: para as sementes 1 a 200, `nextStep(floor, start, stairs, [])` não é `null`, a borda é toda parede e há de 4 a 7 salas; `canStep` devolve `false` em diagonal com uma quina de parede; mesma semente → mesmo mapa; `lineOfSight` falso através de parede.
- [ ] **Step 2:** `npx vitest run tests/dungeon.test.ts` → falha.
- [ ] **Step 3:** implementar (`nextStep` por busca em largura usando `canStep`; `lineOfSight` por Bresenham).
- [ ] **Step 4:** rodar → passa.
- [ ] **Step 5:** commit `feat: gerador da cripta`.

### Task 3: Turnos e inimigos

**Files:** Create `src/game/{state,turn,ai}.ts`. Test `tests/turn.test.ts`.

**Interfaces:**
- Consumes: tudo das Tasks 1 e 2.
- Produces: `GameState = {rng; floorNumber; floor; hero; monsters:Creature[]; turn:number; log:{key:string;params?:Record<string,string|number>}[]; status:'playing'|'won'|'lost'; secondWindUses:number; bonusUsed:boolean; reactionsOn:boolean}`; `Action = {type:'move';dir:Pos}|{type:'attack';targetId:string}|{type:'wait'}|{type:'secondWind'}|{type:'toggleReactions'}`; `newGame(seed):GameState`; `act(state,action):void`.

Regras:
- `move`, `attack` e `wait` gastam o turno; depois cada monstro vivo age. Jogada inválida (parede, alvo não adjacente) não gasta turno.
- Andar contra um monstro adjacente vira ataque.
- Monstro percebe o herói com linha de visão e distância ≤ 8. Na primeira vez: iniciativa (d20 + bônus de cada); se vencer, age imediatamente.
- Deslocamento: a cada turno `movement = min(movement + speed, 30)`; andar exige e gasta 30. Atacar não gasta movimento. Zumbi anda 2 de cada 3 turnos.
- Reação: quem sai do alcance (distância 1) de um inimigo leva um ataque de oportunidade, no máximo 1 por criatura por turno. `reactionsOn` controla só a do herói.
- Retomar o Fôlego (Second Wind): ação bônus, cura `1d10 + 1` até o máximo, 2 usos por jogo, não gasta turno, 1 vez por turno.
- Monstros por andar: `3 + floorNumber`, metade zumbis, nunca na sala inicial.

- [ ] **Step 1:** testes com estado montado à mão: parede não muda `turn`; zumbi perseguindo por 3 turnos anda 2; sair do lado de um esqueleto gera 1 ataque dele; com `reactionsOn=false` o herói não ataca quem foge do alcance; `secondWind` cura sem mudar `turn`, a segunda no mesmo turno é ignorada e a terceira no jogo também; monstro que vence a iniciativa age na hora.
- [ ] **Step 2:** rodar → falha.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** rodar → passa.
- [ ] **Step 5:** commit `feat: turnos e inimigos`.

### Task 4: Andares, vitória e derrota

**Files:** Modify `src/game/{state,turn}.ts`. Test `tests/progress.test.ts`.

**Interfaces:** Consumes `GameState`, `act`. Produces: comportamento de `floorNumber` e `status`.

Pisar na escada leva ao próximo andar (PV e usos mantidos, novos monstros); na escada do andar 3, `status='won'`. Herói a 0 PV: `status='lost'` (sozinho, o grupo todo caiu; testes contra a morte entram no Plano 3, com os aliados).

- [ ] **Step 1:** testes: escada no andar 1 → `floorNumber === 2` e `hp` igual; escada no andar 3 → `'won'`; golpe fatal → `'lost'`; depois disso `act` não altera `turn` nem `log`.
- [ ] **Step 2:** rodar → falha. **Step 3:** implementar. **Step 4:** rodar → passa.
- [ ] **Step 5:** commit `feat: andares, vitória e derrota`.

### Task 5: Tela, controles e idiomas

**Files:** Create `src/main.ts`, `src/scenes/CryptScene.ts`, `src/input/input.ts`, `src/i18n/{index,pt,en}.ts`. Test `tests/input.test.ts`, `tests/i18n.test.ts`, `tests/e2e/smoke.spec.ts`, `playwright.config.ts`.

**Interfaces:**
- Consumes: `newGame`, `act`, `GameState`, `Action`.
- Produces: `detectLang(tag:string):'pt'|'en'`; `t(lang,key,params?):string`; `keyToAction(key):Action|null`; `tapToAction(state,tile:Pos):Action|null`.

Teclado: setas e WASD (ortogonais), QEZC (diagonais), espaço (esperar), F (Retomar o Fôlego), R (reações). Toque/clique: monstro adjacente → ataque; o próprio herói → esperar; outro quadrado → 1 passo nessa direção. Na tela: PV, andar, botões (Fôlego, Reações, Idioma, Novo jogo, Créditos) e as últimas 4 linhas do registro com as rolagens. Câmera segue o herói; escala `RESIZE`. Sprites provisórios 16x16 gerados em código, ampliados sem suavização.

- [ ] **Step 1:** testes: `detectLang('pt-BR')==='pt'`, `detectLang('fr-FR')==='en'`; `pt` e `en` têm exatamente as mesmas chaves; `keyToAction('e')` é passo `{x:1,y:-1}`; `tapToAction` para os três casos.
- [ ] **Step 2:** rodar → falha. **Step 3:** implementar; enquanto há animação, a entrada é descartada (e `keydown` repetido é ignorado).
- [ ] **Step 4:** `npm test && npm run build` → passa.
- [ ] **Step 5:** teste no navegador em 390x844 e 1280x720: a tela carrega sem erros no console, os botões ficam dentro da janela, também após trocar a orientação; apertar espaço aumenta o turno em 1. Usar o Chromium já instalado (`/opt/pw-browsers/chromium`). Capturar uma imagem de cada tamanho e olhar.
- [ ] **Step 6:** commit `feat: tela jogável em celular e computador`.

### Task 6: Instalar no celular e publicar

**Files:** Modify `vite.config.ts`, `README.md`. Create `public/icon-192.png`, `public/icon-512.png` (desenho nosso).

- [ ] **Step 1:** configurar `vite-plugin-pwa` (nome "Mystery Dungeon", `display: standalone`, ícones, atualização automática).
- [ ] **Step 2:** `npm run build` → `dist/manifest.webmanifest` e `dist/sw.js` existem.
- [ ] **Step 3:** publicar na Vercel (aprovado no SPEC) ligada ao repositório; se precisar de ação do dono, entregar passo a passo com links. Abrir o endereço e conferir que o jogo carrega.
- [ ] **Step 4:** README: como jogar, controles, como instalar no celular (Android e iPhone) e o link.
- [ ] **Step 5:** commit `feat: instalação no celular e publicação` e push.
