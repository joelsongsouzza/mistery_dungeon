import { LEGAL } from './legal';
import type { pt } from './pt';

export const en: Record<keyof typeof pt, string> = {
  'kind.hero': 'Fighter',
  'kind.skeleton': 'Skeleton',
  'kind.zombie': 'Zombie',

  'log.hit': '{attacker} hits {target} (d20 {roll}, total {total}): {damage} damage.',
  'log.crit': 'Critical! {attacker} hits {target} (d20 {roll}, total {total}): {damage} damage.',
  'log.miss': '{attacker} misses {target} (d20 {roll}, total {total}).',
  'log.vulnerable': '{target} is vulnerable: double damage.',
  'log.fortitude': '{target} refuses to die and stays at 1 HP.',
  'log.death': '{target} falls.',
  'log.spotted': '{monster} spotted you!',
  'log.whiff': '{attacker} swings at thin air.',
  'log.secondWind': 'Second Wind (d10 {roll}): +{healed} HP.',
  'log.descend': 'You go down to floor {floor} and rest: HP and Second Wind restored.',
  'log.sap': '{target} is off balance: disadvantage on its next attack.',
  'log.won': 'You made it out of the crypt alive!',
  'log.lost': 'You fell in the crypt.',

  'hud.hp': 'HP {hp}/{max}',
  'hud.floor': 'Floor {floor}/{total}',
  'hud.turn': 'Turn {turn}',
  'hud.log': 'Log',

  'button.secondWind': 'Second Wind ({uses})',
  'button.attack': 'Attack',
  'button.language': 'Português',
  'button.newGame': 'New game',
  'button.credits': 'Credits',
  'button.close': 'Close',

  'fx.miss': 'miss',
  'confirm.newGame': 'Start a new game? Your current run will be lost.',

  'end.won': 'Victory!',
  'end.lost': 'Defeat',

  'credits.title': 'Credits',
  ...LEGAL,
};
