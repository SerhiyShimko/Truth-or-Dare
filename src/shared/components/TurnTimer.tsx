import { useEffect, useRef, useState } from 'react';
import { playSound } from '../utils/sound';

interface Props {
  seconds: number;
  sound: boolean;
  onExpire: () => void;
}

// Зворотний відлік ходу. Компонент перезапускається через key для кожного гравця.
export function TurnTimer({ seconds, sound, onExpire }: Props) {
  const [left, setLeft] = useState(seconds);
  const expire = useRef(onExpire);

  useEffect(() => {
    expire.current = onExpire;
  });

  useEffect(() => {
    const deadline = Date.now() + seconds * 1000;
    let last = seconds;
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      if (rest !== last) {
        last = rest;
        setLeft(rest);
        if (rest > 0 && rest <= 5 && sound) playSound('tick');
      }
      if (rest === 0) {
        clearInterval(timer);
        expire.current();
      }
    }, 250);
    return () => clearInterval(timer);
  }, [seconds, sound]);

  return (
    <div
      className={`turn-timer ${left <= 10 ? 'turn-timer-hurry' : ''}`}
      role="timer"
      aria-live="off"
    >
      <div className="turn-timer-bar">
        <span style={{ width: `${(left / seconds) * 100}%` }} />
      </div>
      <span className="turn-timer-text">⏱ {left} с</span>
    </div>
  );
}
