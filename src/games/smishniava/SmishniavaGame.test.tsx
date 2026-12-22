import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RosterProvider } from '../../shared/roster/RosterProvider';
import SmishniavaGame from './SmishniavaGame';

beforeEach(() => localStorage.clear());

test('повний раунд через інтерфейс: відповіді, голосування, результати', async () => {
  const user = userEvent.setup();
  render(
    <RosterProvider>
      <SmishniavaGame onExit={() => {}} />
    </RosterProvider>,
  );

  for (const name of ['Аня', 'Богдан', 'Віра']) {
    await user.type(screen.getByPlaceholderText("Ім'я гравця"), `${name}{Enter}`);
  }
  await user.click(screen.getByRole('button', { name: '🔊 Звук є' })); // без AudioContext у тестах
  await user.click(screen.getByRole('button', { name: 'Почати гру' }));
  await user.click(screen.getByRole('button', { name: 'Писати відповіді' }));

  for (const name of ['Аня', 'Богдан', 'Віра']) {
    await user.click(screen.getByRole('button', { name: `Я ${name}, показати` }));
    for (const input of screen.getAllByRole('textbox')) await user.type(input, `слово ${name}`);
    await user.click(screen.getByRole('button', { name: 'Готово, сховати' }));
  }

  expect(screen.getByRole('heading', { name: /Усі відповіді/ })).toBeInTheDocument();
  expect(screen.queryByText('Аня')).not.toBeInTheDocument(); // анонімно
  await user.click(screen.getByRole('button', { name: 'До голосування' }));

  for (const name of ['Аня', 'Богдан', 'Віра']) {
    await user.click(screen.getByRole('button', { name: `Я ${name}, показати` }));
    const options = screen.getAllByRole('radio');
    expect(options.filter((o) => (o as HTMLButtonElement).disabled)).toHaveLength(1);
    await user.click(options.find((o) => !(o as HTMLButtonElement).disabled)!);
    await user.click(screen.getByRole('button', { name: 'Віддати голос' }));
  }

  expect(screen.getByRole('heading', { name: 'Таблиця лідерів' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Наступний раунд/ })).toBeInTheDocument();
});
