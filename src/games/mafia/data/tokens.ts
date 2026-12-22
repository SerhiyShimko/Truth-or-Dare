import type { Team, Token } from '../types';

interface TokenInfo {
  name: string;
  plural: string;
  emoji: string;
  text: string;
}

const ADULT: Record<Token, TokenInfo> = {
  agent: {
    name: 'Агент',
    plural: 'Агент',
    emoji: '🕵️',
    text: 'Довірена особа поліції. Щоночі ти дізнаєшся, чи вибраний гравець мафіозі. Ділитися цим чи ні — вирішуй сам. Ти виграєш разом із поліцією.',
  },
  mafia: {
    name: 'Мафіозі',
    plural: 'Мафіозі',
    emoji: '🕴️',
    text: 'Уночі ви з іншими мафіозі тихо вибираєте, кого прибрати. Удень видавайте себе за чесних. Ви виграєте, коли не залишиться жодного полісмена.',
  },
  police: {
    name: 'Полісмен',
    plural: 'Полісмени',
    emoji: '👮',
    text: 'Уночі ти спиш, а вдень на нараді шукаєш мафіозі. Вигравайте, коли не залишиться жодного мафіозі.',
  },
};

// Дитяча версія: курсанти поліцейської академії ловлять розбишак.
const KIDS: Record<Token, TokenInfo> = {
  ...ADULT,
  mafia: {
    name: 'Розбишака',
    plural: 'Розбишаки',
    emoji: '🦹',
    text: 'Уночі ви з іншими розбишаками тихо вибираєте, кого вивести з гри. Удень удавайте чесних курсантів. Ви виграєте, коли не залишиться жодного поліцейського.',
  },
  police: {
    name: 'Поліцейський',
    plural: 'Поліцейські',
    emoji: '👮',
    text: 'Ти курсант поліцейської академії. Удень разом з усіма шукаєш розбишак. Вигравайте, коли не залишиться жодного розбишаки.',
  },
};

export function tokenInfo(token: Token, kids: boolean): TokenInfo {
  return (kids ? KIDS : ADULT)[token];
}

export function teamName(team: Team, kids: boolean) {
  if (team === 'gang') return 'Нова банда';
  if (team === 'mafia') return kids ? 'Розбишаки' : 'Мафія';
  return kids ? 'Поліцейські' : 'Поліція';
}

export const TEAM_EMOJI: Record<Team, string> = { police: '🚓', mafia: '🕴️', gang: '🐍' };
