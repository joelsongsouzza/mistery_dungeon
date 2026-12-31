# Mystery Dungeon (nome provisório)

Jogo de navegador (celular e computador) no estilo *mystery dungeon*, em pixel art, com regras de D&D 5.5e. Projeto pessoal, gratuito e não oficial.

**Status:** primeira versão jogável (Plano 1).

**Jogue aqui:** https://mystery-dungeon-seven.vercel.app (o endereço pede o seu login da Vercel).

## Como jogar
Desça pelas escadas até o fim do 3º andar e saia vivo. Esqueletos e zumbis ficam no caminho, e os ataques usam dados de D&D (d20 para acertar).

- O jogo é por turnos: os inimigos só se mexem depois de você. Em cada turno você anda 1 quadrado **ou** faz 1 ação (atacar ou esperar).
- Para atacar, aperte **Atacar**: o golpe vai para onde o herói está virado (a setinha amarela). Se não houver ninguém ali, ele vira para um inimigo vizinho. Sem ninguém por perto, golpeia o ar e gasta o turno. Tocar num inimigo vizinho também ataca.
- Andar contra um inimigo não ataca, só vira para ele.
- **Fôlego** (Retomar o Fôlego): recupera 1d10+1 PV (pontos de vida). Não gasta o turno, vale 1 vez por turno e tem 2 usos por andar.
- **Descanso na escada:** ao descer, seus PV voltam ao máximo e o Fôlego volta a ter 2 usos.
- **Espada longa:** quem você acerta tem desvantagem (rola 2 dados e fica com o pior) no próximo ataque, se ele vier antes do seu próximo turno.
- O 1º andar tem 1 monstro, o 2º tem 2 e o 3º tem 3.
- **Defesa:** o guerreiro tem o Estilo de Luta Defesa (+1 na CA, a dificuldade de acertá-lo).
- Cada inimigo, no turno dele, anda **ou** ataca. Sair de perto não dá golpe de graça a ninguém.
- Se seus PV chegarem a 0, é derrota.
- A partida ainda **não é salva**: fechar ou recarregar a página começa outra.

### Controles no computador
| Tecla | O que faz |
|---|---|
| Setas ou W A S D | Andar para cima, esquerda, baixo e direita |
| Q, E, Z, C | Andar nas diagonais (cima-esquerda, cima-direita, baixo-esquerda, baixo-direita) |
| Espaço | Esperar 1 turno |
| F | Fôlego |
| X ou J | Atacar |

O clique do mouse no mapa funciona como o toque do celular.

### Controles no celular
- **Tocar num quadrado:** dá 1 passo na direção dele (nas 8 direções).
- **Tocar num inimigo vizinho:** ataca.
- **Tocar no seu herói:** espera 1 turno.

Os botões da tela fazem o resto: Atacar, Fôlego, idioma (English/Português), Novo jogo (pede confirmação se houver partida em andamento) e Créditos.

## Instalar no celular
O jogo é um PWA (um site que funciona como aplicativo): ganha um ícone na tela inicial, abre sem a barra do navegador e funciona sem internet. Não precisa de loja de aplicativos.

### Android (Chrome)
1. Com internet, abra o endereço do jogo no **Chrome**.
2. Toque nos três pontinhos (**⋮**), no canto superior direito.
3. Toque em **Adicionar à tela inicial** (em algumas versões aparece **Instalar app**).
4. Se perguntar, escolha **Instalar** e confirme.
5. Abra o jogo pelo ícone **Mystery Dungeon**.

### iPhone (Safari)
1. Com internet, abra o endereço do jogo no **Safari**.
2. Toque no botão **Compartilhar** (o quadrado com uma seta para cima). Em versões novas do iOS (o sistema do iPhone), pode ser preciso tocar antes nos três pontinhos (**…**).
3. Role a lista e toque em **Adicionar à Tela de Início**.
4. Toque em **Adicionar**, no canto superior direito.
5. Abra o jogo pelo ícone **Mystery Dungeon** uma vez ainda com internet. Depois disso ele funciona sem.

Quando sair uma versão nova, ela é baixada sozinha na próxima vez que você abrir com internet. Feche o jogo e abra de novo para vê-la.

## A ideia
- Crie seu herói: classe, antecedente, espécie, atributos e aparência.
- Explore masmorras aleatórias, por turnos, em Forgotten Realms, com tom heroico e sombrio.
- **Os Desaparecidos:** masmorras que mudam de forma estão engolindo pessoas, e você lidera uma companhia de resgate.
- Resgate e recrute aliados. Cuidado: se morrerem, é de vez.
- Adicione seu próprio conteúdo (homebrew, Unearthed Arcana etc.).
- Português e inglês.

## Documentos
- [SPEC.md](SPEC.md): como o jogo funciona, o que está decidido e o que falta decidir.
- [AGENT.md](AGENT.md): instruções para assistentes de IA.

## Para quem vai programar
Precisa do Node.js (programa que roda JavaScript fora do navegador) 22.12 ou mais novo.

- `npm install`: instala as dependências.
- `npm run dev`: abre o jogo localmente para desenvolver.
- `npm test`: roda os testes.
- `npm run build`: gera a versão para publicar na pasta `dist/`.
- `node scripts/make-icons.mjs`: gera de novo os ícones do app.

## Créditos
Mystery Dungeon is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
