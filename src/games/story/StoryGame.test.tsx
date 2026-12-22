import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RosterProvider } from '../../shared/roster/RosterProvider';
import StoryGame from './StoryGame';

beforeEach(() => localStorage.clear());

test('повна гра через інтерфейс: історія, голосування, фінал', async () => {
  const user = userEvent.setup();
  render(
    <RosterProvider>
      <StoryGame onExit={() => {}} />
    </RosterProvider>,
  );

  for (const name of ['Аня', 'Богдан']) {
    await user.type(screen.getByPlaceholderText("Ім'я гравця"), `${name}{Enter}`);
  }
  await user.click(screen.getByRole('button', { name: /Далі/ }));
  const pick = (group: RegExp, option: string) =>
    user.click(
      within(screen.getByRole('group', { name: group })).getByRole('button', { name: option }),
    );
  await pick(/Речень від кожного/, '1');
  await pick(/Раундів/, '1');
  await user.click(screen.getByRole('button', { name: '∞' }));
  await user.click(screen.getByRole('button', { name: '🔊 Звук є' }));
  await user.click(screen.getByRole('button', { name: 'Почати гру' }));
  await user.click(screen.getByRole('button', { name: /Поїхали/ }));

  for (let i = 0; i < 2; i++) {
    await user.click(screen.getByRole('button', { name: /показати$/ }));
    const box = screen.getByPlaceholderText('Одне речення, яке продовжує історію');
    await user.type(box, 'Перше. Друге');
    expect(screen.getByRole('button', { name: 'Готово, сховати' })).toBeDisabled();
    await user.clear(box);
    await user.type(box, `Речення номер ${i + 1}.`);
    await user.click(screen.getByRole('button', { name: 'Готово, сховати' }));
  }

  expect(screen.getByRole('heading', { name: /Наша історія/ })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'До голосування' }));

  for (let i = 0; i < 2; i++) {
    await user.click(screen.getByRole('button', { name: /показати$/ }));
    const options = screen.getAllByRole('radio');
    expect(options.filter((o) => (o as HTMLButtonElement).disabled)).toHaveLength(1);
    await user.click(options.find((o) => !(o as HTMLButtonElement).disabled)!);
    await user.click(screen.getByRole('button', { name: 'Віддати голос' }));
  }

  expect(screen.getByRole('heading', { name: /Нічия/ })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Підсумки гри/ }));
  expect(screen.getByRole('heading', { name: /Перемогу ділять/ })).toBeInTheDocument();
  expect(screen.getByText(/Історія 1/)).toBeInTheDocument();
});
