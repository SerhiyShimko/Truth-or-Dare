import { Fragment } from 'react';
import { splitSentence } from '../logic';

interface Props {
  text: string;
  parts?: string[];
  className?: string;
  label?: string;
}

// Речення з пропусками. Якщо передано відповіді, вони вписуються в пропуски.
export function SentenceCard({ text, parts, className = '', label }: Props) {
  const pieces = splitSentence(text);
  const blanks = Math.max(1, pieces.length - 1);
  if (pieces.length === 1) pieces.push('');

  return (
    <div className={`sm-sentence ${className}`}>
      {label && <div className="sm-label">{label}</div>}
      <p>
        {pieces.map((piece, i) => (
          <Fragment key={i}>
            {piece}
            {i < blanks &&
              (parts?.[i] ? (
                <mark className="sm-blank sm-filled">{parts[i]}</mark>
              ) : (
                <span className="sm-blank" aria-label="пропуск">
                  &nbsp;
                </span>
              ))}
          </Fragment>
        ))}
      </p>
    </div>
  );
}
