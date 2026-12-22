const tones = {
  card: [520, 780],
  ok: [660, 880, 1100],
  bad: [300, 220],
  out: [330, 247, 185, 123],
  vote: [740, 990],
  reveal: [440, 554, 659],
  win: [523, 659, 784, 1047, 1319],
  tick: [1200],
  stamp: [196, 147, 110],
};

export type SoundKind = keyof typeof tones;

let context: AudioContext | undefined;

export function playSound(kind: SoundKind) {
  try {
    context ??= new AudioContext();
    const ctx = context;
    tones[kind].forEach((frequency, i) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + i * 0.13;
      oscillator.frequency.value = frequency;
      oscillator.type = kind === 'out' ? 'sawtooth' : 'triangle';
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.2);
    });
  } catch {
    // Без звуку гра працює далі.
  }
}
