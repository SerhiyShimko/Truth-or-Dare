import { tokenInfo } from '../data/tokens';
import type { State } from '../types';

// Що оголошує ведучий на цьому кроці. Цей самий текст показуємо великими літерами.
export function narration(s: State): string | null {
  const kids = s.settings.version === 'kids';
  const mafia = tokenInfo('mafia', kids).plural;
  if (s.phase === 'night') {
    switch (s.nightStep) {
      case 'sleep':
        return `Ніч ${s.round}. Місто засинає. Усі заплющують очі.`;
      case 'gang':
        return 'Нова банда, розплющте очі й подивіться одне на одного. Потім заплющте очі.';
      case 'agent':
        return 'Агенте, розплющ очі. Візьми телефон і вибери гравця, якого хочеш перевірити.';
      case 'agentResult':
        return 'Запам’ятай результат. Поклади телефон і заплющ очі.';
      case 'mafia':
        return `${mafia}, розплющте очі. Тихо вирішіть, кого прибрати цієї ночі.`;
      case 'recruit':
        return 'Торкніться плеча новобранця. Новобранцю, розплющ очі: ти тепер з ними.';
      case 'wake':
        return `${mafia} заплющують очі. Місто прокидається. Усі розплющують очі.`;
    }
  }
  if (s.phase === 'morning' && !s.queue.length) return 'Настав ранок. Починаємо нараду.';
  if (s.phase === 'vote' && s.vote.stage === 'speech') {
    return 'Останнє слово. Кожен висунутий може сказати промову на свій захист.';
  }
  return null;
}

// Озвучення ведучого голосом браузера, якщо він уміє українську.
export function speak(text: string) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'uk-UA';
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('uk'));
    if (voice) utterance.voice = voice;
    synth.cancel();
    synth.speak(utterance);
  } catch {
    // Без голосу гра працює: текст видно на екрані.
  }
}

export function voiceAvailable() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}
