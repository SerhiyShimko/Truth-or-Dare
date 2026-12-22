import { useState } from 'react';
import { copyText } from '../../../shared/utils/clipboard';

export function CopyButton({ text, label = '📋 Скопіювати' }: { text: string; label?: string }) {
  const [status, setStatus] = useState<'idle' | 'ok' | 'fail'>('idle');

  const copy = async () => {
    setStatus((await copyText(text)) ? 'ok' : 'fail');
    setTimeout(() => setStatus('idle'), 2000);
  };

  return (
    <button onClick={copy}>
      {status === 'ok' ? '✅ Скопійовано' : status === 'fail' ? 'Не вдалося' : label}
    </button>
  );
}
