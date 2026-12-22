import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RosterProvider } from '../../shared/roster/RosterProvider';
import MafiaGame from './MafiaGame';

const NAMES = ['Аня', 'Богдан', 'Віра', 'Гліб', 'Дана', 'Еля', 'Женя', 'Зоя'];
const TOKENS = ['Агент', 'Мафіозі', 'Полісмен'];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('players', JSON.stringify(NAMES));
});

const visibleToken = () => TOKENS.filter((n) => screen.queryByRole('heading', { name: n }));

test('повний раунд: роздача, Агент, Мафія, ранок, нарада, два голосування', async () => {
  const user = userEvent.setup();
  render(
    <RosterProvider>
      <MafiaGame onExit={() => {}} />
    </RosterProvider>,
  );

  expect(screen.getByRole('heading', { level: 1, name: 'Мафія' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Далі: версія гри/ }));
  expect(screen.getByText(/Мафіозі: 2/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Базова/ }));
  await user.click(screen.getByRole('button', { name: /Роздати жетони/ }));

  // Роздача: жетон видно лише після підтвердження.
  for (let i = 0; i < NAMES.length; i++) {
    expect(screen.getByText('Передайте телефон')).toBeInTheDocument();
    expect(visibleToken()).toEqual([]);
    await user.click(screen.getByRole('button', { name: /^Я .+, показати$/ }));
    expect(visibleToken()).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: /Запам’ятав/ }));
  }

  await user.click(screen.getByRole('button', { name: /Почати першу ніч/ }));
  expect(screen.getByText(/Місто засинає/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Усі заплющили очі/ }));

  // Агент перевіряє першого доступного гравця.
  expect(screen.getByText(/Агенте, розплющ очі/)).toBeInTheDocument();
  await user.click(screen.getAllByRole('button', { pressed: false })[0]);
  await user.click(screen.getByRole('button', { name: 'Показати жетон' }));
  expect(screen.getByText(/Жетон гравця/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /кладу телефон/ }));

  // Мафія прибирає першого доступного гравця.
  expect(screen.getByText(/за столом/)).toBeInTheDocument();
  await user.click(screen.getAllByRole('button', { pressed: false })[0]);
  await user.click(screen.getByRole('button', { name: /^Прибрати:/ }));
  await user.click(screen.getByRole('button', { name: /Усі розплющили очі/ }));

  expect(screen.getByText(/Цієї ночі мафія прибрала/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Відкрити жетон/ }));
  expect(screen.getByText(/мовчить і не підказує/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Далі' }));

  await user.click(screen.getByRole('button', { name: /Почати нараду/ }));
  expect(screen.getByRole('heading', { level: 2, name: /Вибули \(1\)/ })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /До голосування/ }));

  // Перше голосування: три руки за першого кандидата.
  const plus = screen.getAllByRole('button', { name: /^Плюс голос/ })[0];
  await user.click(plus);
  await user.click(plus);
  await user.click(plus);
  await user.click(screen.getByRole('button', { name: 'Підрахувати' }));
  expect(screen.getByText(/Останнє слово/, { selector: 'header' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /^Вирок:/ }));

  expect(screen.getByText(/Нарада вирішила/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Відкрити жетон/ }));
  const next = screen.queryByRole('button', { name: 'Далі' });
  if (next) await user.click(next);

  // Якщо гра не закінчилася, місто знову засинає.
  const sleep = screen.queryByRole('button', { name: /Місто засинає/ });
  if (sleep) {
    await user.click(sleep);
    expect(screen.getByText(/Ніч 2/, { selector: 'header' })).toBeInTheDocument();
  } else {
    expect(screen.getByText(/Фінал/)).toBeInTheDocument();
  }
});
