import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RosterProvider } from '../../shared/roster/RosterProvider';
import WhoSaidGame from './WhoSaidGame';

beforeEach(() => localStorage.clear());

test('повна гра через інтерфейс: факти, допит, розкриття, фінал', async () => {
  const user = userEvent.setup();
  render(
    <RosterProvider>
      <WhoSaidGame onExit={() => {}} />
    </RosterProvider>,
  );
  const names = ['Аня', 'Богдан', 'Віра'];

  for (const name of names) {
    await user.type(screen.getByPlaceholderText("Ім'я гравця"), `${name}{Enter}`);
  }
  await user.click(screen.getByRole('button', { name: /Далі/ }));
  const group = (label: RegExp) => within(screen.getByRole('group', { name: label }));
  await user.click(group(/Раундів/).getByRole('button', { name: '1' }));
  await user.click(group(/Час на факт/).getByRole('button', { name: '∞' }));
  await user.click(screen.getByRole('button', { name: '🔊 Звук є' }));
  await user.click(screen.getByRole('button', { name: 'Відкрити справи' }));

  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Я ${name}, показати` }));
    await user.type(screen.getByRole('textbox'), `Таємний факт ${name}`);
    await user.click(screen.getByRole('button', { name: /Зберегти таємно/ }));
    // Після кожного факту, крім останнього, одразу екран передачі, і текст не видно.
    if (name !== names[names.length - 1]) {
      expect(screen.getByText('Передайте телефон')).toBeInTheDocument();
      expect(screen.queryByText(`«Таємний факт ${name}»`)).not.toBeInTheDocument();
    }
  }

  for (let fact = 0; fact < 3; fact++) {
    await user.click(screen.getByRole('button', { name: /Почати допит/ }));
    for (const name of names) {
      await user.click(screen.getByRole('button', { name: `Я ${name}, показати` }));
      const pass = screen.queryByRole('button', { name: 'Далі' });
      if (pass) {
        await user.click(pass);
        continue;
      }
      const suspects = screen.getAllByRole('radio');
      expect(suspects).toHaveLength(2); // себе в списку немає
      await user.click(suspects[0]);
      await user.click(screen.getByRole('button', { name: /Звинуватити/ }));
    }
    expect(screen.getByText(/^(РОЗКРИТО|НЕ РОЗКРИТО)$/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Наступна справа|Фінальний рейтинг/ }));
  }

  expect(screen.getByRole('heading', { name: 'Фінальний рейтинг' })).toBeInTheDocument();
});
