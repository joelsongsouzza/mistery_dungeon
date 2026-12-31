# AGENT.md: instruções para assistentes de IA neste projeto

## Sobre o projeto
Jogo de navegador no estilo *mystery dungeon* com regras de D&D 5.5e (SRD 5.2.1). A especificação está em [SPEC.md](SPEC.md).

## Fase atual
**Plano 1 concluído e publicado** (https://mystery-dungeon-seven.vercel.app; cada push na branch de produção publica de novo). Próximo: Plano 2 (criação de personagem e visual). Código só seguindo um plano aprovado em `docs/superpowers/plans/`.

## Tecnologia
TypeScript com Phaser (ver SPEC.md, seção 10).

## Como se comunicar
- Português, informal e amigável ("brother", "meu nobre"), sem exagerar, mantendo o profissionalismo.
- Termos simples. Todo termo técnico ou sigla vem explicado entre parênteses.
- Instruções para a pessoa fazer algo: passo a passo completo, com links e textos exatos para digitar.
- Ser proativo: sugerir, antecipar problemas e propor o próximo passo.

## Regras do projeto
- Projeto pessoal e sem fins lucrativos.
- O repositório é público: só vai para o Git o conteúdo do SRD 5.2.1 (CC-BY-4.0) ou criado por nós. Nunca copiar texto ou arte de livros, Unearthed Arcana ou homebrew de terceiros; isso entra por pacote de conteúdo, em `conteudo-privado/` (ignorada pelo Git) ou no navegador.
- Mundos e personagens de D&D seguem a Política de Conteúdo de Fã (ver SPEC.md, seção 3.4). Sem logos e sem "D&D" no nome do jogo.
- Regras, classes, espécies e afins são **dados**, separados do código, para aceitar pacotes de conteúdo.
- Manter o crédito exigido pela licença (SPEC.md, seção 3.5).
- Regra de jogo na dúvida: conferir o SRD, não confiar na memória.
- Toda decisão nova entra no SPEC.md, marcada como ✅, 💡 ou ❓.
- Manter o README.md coerente com o SPEC.md.
