import { useEffect, useRef, useState } from 'react';
import { playSound } from '../../../shared/utils/sound';
import type { TimerState } from '../types';

interface Props {
  timer: TimerState;
  sound: boolean;
  auto: boolean;
  onStart: (now: number) => void;
  onPause: (now: number) => void;
  onDone: () => void;
  doneLabel: string;
}

const left = (t: TimerState) =>
  t.endsAt === null ? t.left : Math.max(0, Math.ceil((t.endsAt - Date.now()) / 1000));

// Таймер з паузою. Час завершення зберігається в стані, тож після оновлення сторінки відлік триває.
export function Countdown({ timer, sound, auto, onStart, onPause, onDone, doneLabel }: Props) {
  const [rest, setRest] = useState(() => left(timer));
  const done = useRef(onDone);
  const fired = useRef(false);

  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    fired.current = false;
    setRest(left(timer));
    if (timer.endsAt === null) return;
    // Час минув, поки сторінка була закрита.
    if (left(timer) === 0) {
      if (auto) done.current();
      return;
    }
    let last = left(timer);
    const id = setInterval(() => {
      const r = left(timer);
      if (r !== last) {
        last = r;
        setRest(r);
        if (sound && r > 0 && r <= 5) playSound('tick');
        if (r === 0) {
          if (sound) playSound('bad');
          clearInterval(id);
          if (auto && !fired.current) {
            fired.current = true;
            done.current();
          }
        }
      }
    }, 200);
    return () => clearInterval(id);
  }, [timer, sound, auto]);

  const running = timer.endsAt !== null;
  const over = rest === 0;
  const fresh = !running && timer.left === timer.total;
  const mm = Math.floor(rest / 60);
  const ss = String(rest % 60).padStart(2, '0');

  return (
    <div className={`sw-timer ${over ? 'sw-timer-over' : rest <= 10 ? 'sw-timer-hurry' : ''}`}>
      <div className="sw-timer-ring" role="timer" aria-live="off">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="45" className="sw-timer-track" />
          <circle
            cx="50"
            cy="50"
            r="45"
            className="sw-timer-value"
            style={{ strokeDashoffset: 283 - (283 * rest) / timer.total }}
          />
        </svg>
        <span className="sw-timer-text">{over ? 'Час!' : `${mm}:${ss}`}</span>
      </div>
      <div className="row sw-timer-buttons">
        {!over && !running && (
          <button className="button-ok" onClick={() => onStart(Date.now())}>
            {fresh ? '▶ Старт' : '▶ Продовжити'}
          </button>
        )}
        {!over && running && <button onClick={() => onPause(Date.now())}>⏸ Пауза</button>}
        <button className={over ? 'button-ok' : ''} onClick={onDone}>
          {over ? doneLabel : `⏭ ${doneLabel}`}
        </button>
      </div>
    </div>
  );
}
