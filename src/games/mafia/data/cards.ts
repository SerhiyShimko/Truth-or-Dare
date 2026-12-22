import type { ActionCard, CardId, Token } from '../types';

const PM: Token[] = ['police', 'mafia'];
const ALL: Token[] = ['agent', 'police', 'mafia'];

export const CARDS: Record<CardId, ActionCard> = {
  vest: {
    id: 'vest',
    name: 'Бронежилет',
    emoji: '🦺',
    users: PM,
    phase: 'Коли тебе вбивають',
    text: 'Коли тебе вбила мафія або вигнало голосування, зіграй картку: ти лишаєшся в грі, а жетон ніхто не побачить. Діє один раз.',
    moment: 'death',
    target: false,
  },
  bandage: {
    id: 'bandage',
    name: 'Перев’язка',
    emoji: '🩹',
    users: PM,
    phase: 'Коли вбивають іншого',
    text: 'Коли вбивають іншого гравця, зіграй картку — він лишається в грі, і його жетон ніхто не побачить. Себе врятувати не можна.',
    moment: 'death',
    target: false,
  },
  recruit: {
    id: 'recruit',
    name: 'Вербування',
    emoji: '🤝',
    users: ['mafia'],
    phase: 'Фаза Мафії',
    text: 'У будь-яку фазу Мафії, поки ти живий, вкажи на гравця — відтепер він грає за мафію. Його жетон не змінюється, і після смерті ніхто не дізнається правди.',
    moment: 'mafia',
    target: true,
  },
  leader: {
    id: 'leader',
    name: 'Лідер',
    emoji: '🎖️',
    users: ALL,
    phase: 'Початок гри',
    text: 'Показується всім одразу. Якщо у фінальному голосуванні нічия — Лідер вирішує, хто вибуває. Наприкінці кожної наради картка переходить до наступного живого гравця.',
    moment: 'passive',
    target: false,
  },
  turncoat: {
    id: 'turncoat',
    name: 'Перевербування',
    emoji: '🔄',
    users: PM,
    phase: 'Уся гра',
    text: 'Ти граєш за протилежну команду, ніж на жетоні. Будь вірним новій команді. Після смерті покажуть лише жетон — правди ніхто не дізнається.',
    moment: 'passive',
    target: false,
  },
  swap: {
    id: 'swap',
    name: 'Зміна ролі',
    emoji: '🔀',
    users: PM,
    phase: 'Початок гри',
    text: 'Показується всім одразу. Можеш помінятися жетоном з будь-яким гравцем — і ви обидва граєте нові ролі. Ти знатимеш його роль, а він — твою.',
    moment: 'start',
    target: false,
  },
  wiretap: {
    id: 'wiretap',
    name: 'Прослуховування',
    emoji: '🎧',
    users: PM,
    phase: 'Кінець наради',
    text: 'Наприкінці наради, після голосування, таємно подивись на жетон одного гравця.',
    moment: 'dusk',
    target: true,
  },
  hideout: {
    id: 'hideout',
    name: 'Схованка',
    emoji: '🏚️',
    users: PM,
    phase: 'Кінець наради',
    text: 'Наприкінці наради зіграй картку: у наступному раунді тебе не можна вбити ні вночі, ні голосуванням. Але й сам ти не голосуєш (обговорювати можна).',
    moment: 'dusk',
    target: false,
  },
  iron: {
    id: 'iron',
    name: 'Залізний лист',
    emoji: '✉️',
    users: PM,
    phase: 'Кінець наради',
    text: 'Наприкінці наради зіграй картку: у наступну фазу Мафії тебе не можна вбити. Голосувати за тебе можна. Мафіозі теж може зіграти нею, щоб заплутати всіх.',
    moment: 'dusk',
    target: false,
  },
  arrest: {
    id: 'arrest',
    name: 'Арешт',
    emoji: '🚔',
    users: PM,
    phase: 'Нарада',
    text: 'Зіграй до голосування: на цій нараді за тебе не можна голосувати. Обговорювати можна.',
    moment: 'day',
    target: false,
  },
  corner: {
    id: 'corner',
    name: 'Постріл з-за рогу',
    emoji: '🔫',
    users: ['police'],
    phase: 'Нарада',
    text: 'Під час наради, поки ти живий, вкажи на гравця — його вбито, і він відкриває жетон.',
    moment: 'day',
    target: true,
  },
  capture: {
    id: 'capture',
    name: 'Захоплення',
    emoji: '⛓️',
    users: ['police'],
    phase: 'Нарада',
    text: 'Зіграй до голосування й вкажи на гравця: на цій нараді він не голосує, але обговорювати може, і за нього голосувати можна.',
    moment: 'day',
    target: true,
  },
  lastShot: {
    id: 'lastShot',
    name: 'Останній постріл',
    emoji: '💥',
    users: ['police'],
    phase: 'Коли тебе вбили',
    text: 'Коли тебе вбили (у будь-який момент), вкажи на гравця — він теж вибуває і відкриває жетон.',
    moment: 'afterDeath',
    target: true,
  },
  gang: {
    id: 'gang',
    name: 'Нова банда',
    emoji: '🐍',
    users: PM,
    phase: 'Уся гра',
    text: 'Ти — член Нової банди. У першу ніч ви знайомитеся. Ви виграєте, якщо до кінця доживе хоч один член банди, а мафіозі й полісменів без цієї картки не залишиться.',
    moment: 'passive',
    target: false,
  },
  neutral: {
    id: 'neutral',
    name: 'Нейтральна',
    emoji: '🂠',
    users: ALL,
    phase: '—',
    text: 'Ця картка нічого не робить. Вона лише ховає, у кого справжні картки дії.',
    moment: 'passive',
    target: false,
  },
};

// Картки дії, які можна покласти в колоду (усе, крім нейтральної).
export const ACTION_CARDS: CardId[] = [
  'vest',
  'bandage',
  'recruit',
  'leader',
  'turncoat',
  'swap',
  'wiretap',
  'hideout',
  'iron',
  'arrest',
  'corner',
  'capture',
  'lastShot',
  'gang',
];

// Нова банда завжди йде трьома картками і лише у великій грі.
export const GANG_SIZE = 3;
export const GANG_MIN_PLAYERS = 13;

export function cardWeight(id: CardId) {
  return id === 'gang' ? GANG_SIZE : 1;
}

// Чи може власник такого жетона використати картку.
export function usable(card: CardId, token: Token) {
  return card !== 'neutral' && CARDS[card].users.includes(token);
}
