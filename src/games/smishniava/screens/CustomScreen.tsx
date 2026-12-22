import { useState } from 'react';
import { SentenceCard } from '../components/SentenceCard';
import { MAX_SENTENCE_LENGTH, hasBlank } from '../logic';
import { isValidCustom } from '../reducer';
import type { Smishniava } from '../useSmishniava';

export function CustomScreen({ game }: { game: Smishniava }) {
  const { state, dispatch } = game;
  const [text, setText] = useState('');
  const valid = isValidCustom(text, state.custom);

  const add = () => {
    if (!valid) return;
    dispatch({ type: 'addCustom', text });
    setText('');
  };

  return (
    <>
      <h1>Мої речення</h1>
      <p className="muted">
        Позначте пропуск трьома підкресленнями: <code>___</code>. Пропусків може бути кілька. Ваші
        речення потрапляють у категорію «Мої речення».
      </p>

      <section className="card">
        <textarea
          rows={3}
          maxLength={MAX_SENTENCE_LENGTH}
          placeholder="Наприклад: Мій сусід щоранку ___."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="row">
          <button
            className="button-auto"
            type="button"
            onClick={() => setText((t) => `${t}${t && !t.endsWith(' ') ? ' ' : ''}___`)}
          >
            + пропуск
          </button>
          <button className="button-accent" disabled={!valid} onClick={add}>
            Додати речення
          </button>
        </div>
        {text.trim() && !hasBlank(text) && (
          <p className="muted">Додайте хоча б один пропуск ___.</p>
        )}
        {text.trim() && hasBlank(text) && <SentenceCard text={text} label="Попередній перегляд" />}
      </section>

      {state.custom.length > 0 && (
        <section className="card">
          <h2>Додані ({state.custom.length})</h2>
          <ul className="sm-custom-list">
            {state.custom.map((t) => (
              <li key={t}>
                <span>{t}</span>
                <button
                  aria-label="Видалити речення"
                  onClick={() => dispatch({ type: 'removeCustom', text: t })}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <button className="button-ok button-wide" onClick={() => dispatch({ type: 'closeCustom' })}>
        Готово
      </button>
    </>
  );
}
