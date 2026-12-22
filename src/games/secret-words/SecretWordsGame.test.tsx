import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RosterProvider } from '../../shared/roster/RosterProvider';
import SecretWordsGame from './SecretWordsGame';

const NAMES = ['Аня', 'Богдан', 'Віра', 'Гліб'];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('players', JSON.stringify(NAMES));
});

function renderGame() {
  return render(
    <RosterProvider>
      <SecretWordsGame onExit={() => {}} />
    </RosterProvider>,
  );
}

const secretWords = () =>
  screen
    .getAllByRole('button', { name: /^Замінити слово / })
    .map((b) => b.getAttribute('aria-label')!.replace('Замінити слово ', ''));

test('повний раунд монологів: приватні слова, виступ, здогадки, розкриття, фінал', async () => {
  const user = userEvent.setup();
  const { unmount } = renderGame();

  expect(screen.getByRole('heading', { level: 1, name: 'Підставні слова' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Далі: сценарій шоу/ }));

  // Лишаємо тільки монолог.
  for (const name of ['Телемагазин', 'Дебати', 'Мініатюра']) {
    const remove = screen.queryByRole('button', { name: `Прибрати: ${name}` });
    if (remove) await user.click(remove);
  }
  expect(screen.queryByRole('button', { name: /^Прибрати: / })).toHaveAccessibleName(
    'Прибрати: Монолог',
  );
  await user.click(screen.getByRole('button', { name: /Почати шоу/ }));
  await user.click(screen.getByRole('button', { name: /Починаємо шоу/ }));
  await user.click(screen.getByRole('button', { name: /Поїхали/ }));

  const allWords: string[][] = [];
  for (let perf = 0; perf < 2; perf++) {
    // Передача телефону: до підтвердження слів не видно.
    expect(screen.getByText('Передайте телефон')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Замінити слово / })).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Я .+, показати$/ }));
    const words = secretWords();
    expect(words).toHaveLength(3);
    allWords.push(words);
    await user.click(screen.getByRole('button', { name: /Я готовий\(а\)/ }));

    // Публічний екран виступу — без секретних слів.
    for (const w of words) expect(screen.queryByText(w)).toBeNull();
    await user.click(screen.getByRole('button', { name: /Далі$/ }));
    await user.click(screen.getByRole('button', { name: /До здогадок/ }));

    // Суперники вгадують приватно: одне слово правильно.
    await user.click(screen.getByRole('button', { name: /показати$/ }));
    const inputs = screen.getAllByRole('textbox', { name: /^Здогадка / });
    expect(inputs).toHaveLength(3);
    await user.type(inputs[0], words[0]);
    await user.click(screen.getByRole('button', { name: /Заблокувати відповіді/ }));

    // Розкриття по одному слову.
    for (let i = 1; i <= 3; i++) {
      await user.click(screen.getByRole('button', { name: `🥁 Відкрити слово ${i}` }));
    }
    expect(
      screen.getByRole('button', { name: new RegExp(`зараховано як ${words[0]}`) }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Підтвердити результат/ }));
    expect(screen.getByText(new RegExp(`викрили «${words[0]}»`))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`сховали «${words[1]}»`))).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: perf === 0 ? /Наступний виступ/ : /Підсумки раунду/ }),
    );
  }

  await user.click(screen.getByRole('button', { name: /Фінальний бонус/ }));
  await user.click(screen.getByRole('button', { name: /Без переможця/ }));

  // Кожна команда: 2 сховані + 1 викрите = 3 → нічия.
  expect(screen.getByText(/Нічия!/)).toBeInTheDocument();

  // Після оновлення сторінки фінал зберігається.
  unmount();
  renderGame();
  expect(screen.getByText(/Нічия!/)).toBeInTheDocument();
  const history = screen.getByText(/Історія виступів/).closest('details')!;
  expect(within(history).getByText(`${allWords[0][2]} 🤫`)).toBeInTheDocument();
});

test('приватний екран не лишається відкритим після оновлення сторінки', async () => {
  const user = userEvent.setup();
  const { unmount } = renderGame();
  await user.click(screen.getByRole('button', { name: /Далі: сценарій шоу/ }));
  await user.click(screen.getByRole('button', { name: /Почати шоу/ }));
  await user.click(screen.getByRole('button', { name: /Починаємо шоу/ }));
  await user.click(screen.getByRole('button', { name: /Поїхали/ }));
  await user.click(screen.getByRole('button', { name: /^Я .+, показати$/ }));
  expect(secretWords()).toHaveLength(3);
  unmount();
  renderGame();
  expect(screen.getByText('Передайте телефон')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Замінити слово / })).toBeNull();
});
