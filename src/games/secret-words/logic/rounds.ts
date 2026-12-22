import type { RoundType, Segment, Stage, TemplateId } from '../types';

export interface RoundInfo {
  id: RoundType;
  name: string;
  emoji: string;
  color: string;
  tagline: string;
  rules: string[];
  // Виступає вся команда чи один її представник.
  team: boolean;
  range: [number, number];
  seconds: number;
  multiplier: number;
}

export const ROUNDS: Record<RoundType, RoundInfo> = {
  monologue: {
    id: 'monologue',
    name: 'Монолог',
    emoji: '🎙️',
    color: '#ffc857',
    tagline: 'Одна людина, один мікрофон, три підставні слова',
    rules: [
      'Представник команди виступає на тему з картки.',
      'Він непомітно вплітає у свою промову всі три секретні слова.',
      'Суперники слухають і потім пишуть, які слова здалися підставними.',
    ],
    team: false,
    range: [60, 90],
    seconds: 75,
    multiplier: 1,
  },
  telemarket: {
    id: 'telemarket',
    name: 'Телемагазин',
    emoji: '📺',
    color: '#ff4f7b',
    tagline: 'Продайте те, що нікому не потрібно',
    rules: [
      'Команда отримує дивний товар і продає його, як революційний винахід.',
      'Розкажіть про властивість, перевагу і для кого він.',
      'Три секретні слова мають прозвучати природно — як частина реклами.',
    ],
    team: true,
    range: [60, 90],
    seconds: 75,
    multiplier: 1,
  },
  debate: {
    id: 'debate',
    name: 'Дебати',
    emoji: '⚖️',
    color: '#3d8bfd',
    tagline: 'Дві команди, дві позиції, шість підставних слів',
    rules: [
      'Дві команди захищають протилежні позиції.',
      'Підготовка, основні виступи, контраргументи і фінальне слово.',
      'У кожної команди свої три секретні слова — і суперник уже слухає.',
    ],
    team: true,
    range: [45, 60],
    seconds: 50,
    multiplier: 1,
  },
  song: {
    id: 'song',
    name: 'Вірші та пісні',
    emoji: '🎶',
    color: '#a66bff',
    tagline: 'Музична освіта не потрібна — потрібна сміливість',
    rules: [
      'Учасник складає короткий вірш або пісню на тему в заданому жанрі.',
      'Головне — імпровізація і гумор, а не вокал.',
      'Усі три секретні слова мають бути в тексті.',
    ],
    team: false,
    range: [60, 90],
    seconds: 75,
    multiplier: 1,
  },
  expert: {
    id: 'expert',
    name: 'Експерт',
    emoji: '🧑‍🔬',
    color: '#2fbf84',
    tagline: 'Впевненість — це 90% експертності',
    rules: [
      'Учасник отримує незвичну спеціалізацію і коротко представляється.',
      'Суперники ставлять три запитання (можна з картки або свої).',
      'Не виходьте з ролі й непомітно використайте три секретні слова.',
    ],
    team: false,
    range: [60, 90],
    seconds: 75,
    multiplier: 1,
  },
  jokes: {
    id: 'jokes',
    name: 'Дуже крінжові жарти',
    emoji: '🤡',
    color: '#ff9f43',
    tagline: 'Чим гірше — тим краще',
    rules: [
      'Учасник розповідає три максимально незграбні жарти на тему.',
      'Секретні слова ховаються прямо в жартах.',
      'Жодних образ конкретних людей чи реальних трагедій.',
    ],
    team: false,
    range: [60, 90],
    seconds: 75,
    multiplier: 1,
  },
  scene: {
    id: 'scene',
    name: 'Мініатюра',
    emoji: '🎭',
    color: '#ff2e88',
    tagline: 'Фінальна сценка — подвійні бали',
    rules: [
      'Команда розігрує сценку з персонажами і завданням.',
      'Усі три секретні слова мають прозвучати в діалогах.',
      'Усі бали раунду множаться на два!',
    ],
    team: true,
    range: [90, 120],
    seconds: 105,
    multiplier: 2,
  },
};

export const ROUND_ORDER: RoundType[] = [
  'monologue',
  'telemarket',
  'song',
  'expert',
  'debate',
  'jokes',
  'scene',
];

export const TEMPLATES: Record<
  Exclude<TemplateId, 'custom'>,
  { name: string; emoji: string; rounds: RoundType[] }
> = {
  short: { name: 'Коротке шоу', emoji: '⚡', rounds: ['monologue', 'telemarket', 'scene'] },
  standard: {
    name: 'Стандартне шоу',
    emoji: '🎬',
    rounds: ['monologue', 'telemarket', 'debate', 'scene'],
  },
  full: { name: 'Повне шоу', emoji: '🏆', rounds: ROUND_ORDER },
};

export function defaultDurations(): Record<RoundType, number> {
  const result = {} as Record<RoundType, number>;
  for (const id of ROUND_ORDER) result[id] = ROUNDS[id].seconds;
  return result;
}

// Порядок команд у раунді зсувається, щоб ніхто не виступав завжди першим чи останнім.
export function roundOrder(teams: number, round: number) {
  const base = Array.from({ length: teams }, (_, i) => i);
  const shift = round % teams;
  return [...base.slice(shift), ...base.slice(0, shift)];
}

export function debatePairs(order: number[]) {
  const pairs: { a: number; b: number | null; sparring: number | null }[] = [];
  for (let i = 0; i + 1 < order.length; i += 2)
    pairs.push({ a: order[i], b: order[i + 1], sparring: null });
  if (order.length % 2) pairs.push({ a: order[order.length - 1], b: null, sparring: order[0] });
  return pairs;
}

export function stagesFor(
  type: RoundType,
  teams: number[],
  sparring: number | null,
  prep: number,
  seconds: number,
): Stage[] {
  if (type === 'debate') {
    const [a] = teams;
    const b = teams[1] ?? sparring;
    return [
      { kind: 'prep', label: 'Підготовка обох команд', seconds: Math.max(prep, 30), team: null },
      { kind: 'speak', label: 'Основний виступ', seconds, team: a },
      { kind: 'speak', label: 'Основний виступ', seconds, team: b },
      { kind: 'speak', label: 'Контраргументи', seconds: 30, team: a },
      { kind: 'speak', label: 'Контраргументи', seconds: 30, team: b },
      { kind: 'speak', label: 'Фінальне слово', seconds: 15, team: a },
      { kind: 'speak', label: 'Фінальне слово', seconds: 15, team: b },
    ];
  }
  const stages: Stage[] = [];
  if (prep > 0) stages.push({ kind: 'prep', label: 'Підготовка', seconds: prep, team: teams[0] });
  stages.push({ kind: 'speak', label: 'Виступ', seconds, team: teams[0] });
  return stages;
}

export type { Segment };
