import { BACKGROUND, CANVAS_SIZE, paintStrokes } from '../canvas/strokes';
import type { Chain } from '../types';

const WIDTH = 720;
const PAD = 32;
const IMG = WIDTH - PAD * 2;
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > max && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// Малює весь ланцюжок вертикальною стрічкою і повертає PNG.
export function chainToPng(chain: Chain, names: string[], title: string): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);

  ctx.font = `700 28px ${FONT}`;
  const blocks = chain.steps.map((step) => {
    ctx.font = `700 28px ${FONT}`;
    const lines = step.kind === 'text' ? wrap(ctx, `«${step.text ?? ''}»`, IMG - 32) : [];
    const body = step.kind === 'text' ? lines.length * 38 + 32 : IMG;
    return { step, lines, height: 34 + body + 24 };
  });
  canvas.width = WIDTH;
  canvas.height = 110 + blocks.reduce((s, b) => s + b.height, 0) + 40;

  ctx.fillStyle = '#17122b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffc857';
  ctx.font = `800 34px ${FONT}`;
  ctx.fillText(title, PAD, 60);
  ctx.fillStyle = '#b4aacf';
  ctx.font = `500 18px ${FONT}`;
  ctx.fillText('Зіпсований телефон', PAD, 90);

  let y = 110;
  blocks.forEach(({ step, lines, height }, i) => {
    const who = step.author === null ? 'Початкова фраза' : (names[step.author] ?? '');
    ctx.fillStyle = '#b4aacf';
    ctx.font = `600 18px ${FONT}`;
    ctx.fillText(`${i + 1}. ${step.kind === 'drawing' ? '🎨 ' : '💬 '}${who}`, PAD, y + 22);
    const top = y + 34;
    if (step.kind === 'text') {
      ctx.fillStyle = '#251d45';
      ctx.fillRect(PAD, top, IMG, lines.length * 38 + 32);
      ctx.fillStyle = '#f6f3ff';
      ctx.font = `700 28px ${FONT}`;
      lines.forEach((line, j) => ctx.fillText(line, PAD + 16, top + 44 + j * 38));
    } else {
      ctx.fillStyle = BACKGROUND;
      ctx.fillRect(PAD, top, IMG, IMG);
      paintStrokes(ctx, step.strokes ?? [], IMG / CANVAS_SIZE, PAD, top);
    }
    y += height;
  });

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export async function downloadChain(chain: Chain, names: string[], title: string) {
  const blob = await chainToPng(chain, names, title);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'lancyuzhok'}.png`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
