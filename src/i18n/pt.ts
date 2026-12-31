import { LEGAL } from './legal';

export const pt = {
  'kind.hero': 'Guerreiro',
  'kind.skeleton': 'Esqueleto',
  'kind.zombie': 'Zumbi',

  'log.hit': '{attacker} acerta {target} (d20 {roll}, total {total}): {damage} de dano.',
  'log.crit': 'Crítico! {attacker} acerta {target} (d20 {roll}, total {total}): {damage} de dano.',
  'log.miss': '{attacker} erra {target} (d20 {roll}, total {total}).',
  'log.vulnerable': '{target} é vulnerável: dano dobrado.',
  'log.fortitude': '{target} resiste à morte e fica com 1 PV.',
  'log.death': '{target} caiu.',
  'log.opportunity': 'Ataque de oportunidade de {attacker} contra {target}!',
  'log.spotted': '{monster} avistou você! Iniciativa: {monsterTotal} contra {heroTotal} (você).',
  'log.secondWind': 'Retomar o Fôlego (d10 {roll}): +{healed} PV.',
  'log.reactionsOn': 'Reações ligadas.',
  'log.reactionsOff': 'Reações desligadas.',
  'log.descend': 'Você desce para o andar {floor} e descansa: PV e Fôlego restaurados.',
  'log.sap': '{target} perde o equilíbrio: desvantagem no próximo ataque.',
  'log.won': 'Você escapou da cripta!',
  'log.lost': 'Você caiu na cripta.',

  'hud.hp': 'PV {hp}/{max}',
  'hud.floor': 'Andar {floor}/{total}',
  'hud.turn': 'Turno {turn}',
  'hud.log': 'Registro',

  'button.secondWind': 'Fôlego ({uses})',
  'button.reactionsOn': 'Reações: sim',
  'button.reactionsOff': 'Reações: não',
  'button.language': 'English',
  'button.newGame': 'Novo jogo',
  'button.credits': 'Créditos',
  'button.close': 'Fechar',

  'fx.miss': 'errou',
  'confirm.newGame': 'Começar um novo jogo? A partida atual será perdida.',

  'end.won': 'Vitória!',
  'end.lost': 'Derrota',

  'credits.title': 'Créditos',
  ...LEGAL,
};
