import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RosterProvider } from '../../shared/roster/RosterProvider';
import TelephoneGame from './TelephoneGame';

beforeAll(() => {
  // jsdom не малює на canvas і не знає розмірів — підставляємо мінімум.
  HTMLCanvasElement.prototype.getContext = (() => null) as never;
  HTMLCanvasElement.prototype.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 250, height: 250, right: 250, bottom: 250, x: 0, y: 0 }) as DOMRect;
});

beforeEach(() => localStorage.clear());

function drawLine() {
  const canvas = screen.getByLabelText('Полотно для малювання');
  fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 120, clientY: 60 });
  fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 120, clientY: 60 });
}

test('повна гра: малювання, вгадування, таємність і показ ланцюжків', async () => {
  const user = userEvent.setup();
  render(
    <RosterProvider>
      <TelephoneGame onExit={() => {}} />
    </RosterProvider>,
  );
  const names = ['Аня', 'Богдан', 'Віра'];
  for (const name of names)
    await user.type(screen.getByPlaceholderText("Ім'я гравця"), `${name}{Enter}`);

  await user.click(screen.getByRole('button', { name: /Далі: налаштування/ }));
  const group = (label: RegExp) => within(screen.getByRole('group', { name: label }));
  await user.click(group(/Час на малювання/).getByRole('button', { name: '∞' }));
  await user.click(group(/Час на відповідь/).getByRole('button', { name: '∞' }));
  await user.click(screen.getByRole('button', { name: '🔊 Звук є' }));
  await user.click(screen.getByRole('button', { name: 'Почати гру' }));
  await user.click(screen.getByRole('button', { name: /Поїхали/ }));

  const phrases: string[] = [];
  // Етап 1: усі малюють свою фразу.
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Я ${name}, показати` }));
    phrases.push(screen.getByText(/^«.*»$/).textContent!);
    const done = screen.getByRole('button', { name: /Готово, сховати/ });
    expect(done).toBeDisabled(); // порожній малюнок не здати
    drawLine();
    expect(screen.getByRole('button', { name: 'Скасувати' })).toBeEnabled();
    await user.click(done);
  }

  // Етап 2: бачать лише малюнок — жодної з початкових фраз.
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Я ${name}, показати` }));
    for (const p of phrases) expect(screen.queryByText(p)).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Малюнок' })).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText('Я думаю, це…'), `Здогадка ${name}`);
    await user.click(screen.getByRole('button', { name: /Готово, сховати/ }));
  }

  // Етап 3: малюють за здогадкою.
  for (const name of names) {
    await user.click(screen.getByRole('button', { name: `Я ${name}, показати` }));
    expect(screen.getByText(/^«Здогадка /)).toBeInTheDocument();
    drawLine();
    await user.click(screen.getByRole('button', { name: /Готово, сховати/ }));
  }

  // Показ: етапи відкриваються по одному, з авторами.
  expect(screen.getByRole('heading', { name: /Ланцюжок/ })).toBeInTheDocument();
  expect(screen.getAllByRole('figure')).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: /Далі ▶/ }));
  expect(screen.getAllByRole('figure')).toHaveLength(2);
  await user.click(screen.getByRole('button', { name: 'Показати все' }));
  expect(screen.getAllByRole('figure')).toHaveLength(4);
  expect(screen.getByLabelText('Було і стало')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /Наступний ланцюжок/ }));
  await user.click(screen.getByRole('button', { name: 'Показати все' }));
  await user.click(screen.getByRole('button', { name: /Наступний ланцюжок/ }));
  await user.click(screen.getByRole('button', { name: 'Показати все' }));
  await user.click(screen.getByRole('button', { name: /Завершити гру 🎉/ }));
  expect(screen.getByRole('heading', { name: 'Усі ланцюжки' })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /Раунд 1 · ланцюжок/ })).toHaveLength(3);
});

test('прогрес зберігається після оновлення сторінки, і спершу знову екран передачі', async () => {
  const user = userEvent.setup();
  const view = render(
    <RosterProvider>
      <TelephoneGame onExit={() => {}} />
    </RosterProvider>,
  );
  for (const name of ['Аня', 'Богдан', 'Віра']) {
    await user.type(screen.getByPlaceholderText("Ім'я гравця"), `${name}{Enter}`);
  }
  await user.click(screen.getByRole('button', { name: /Далі: налаштування/ }));
  await user.click(
    within(screen.getByRole('group', { name: /Час на малювання/ })).getByRole('button', {
      name: '∞',
    }),
  );
  await user.click(screen.getByRole('button', { name: '🔊 Звук є' }));
  await user.click(screen.getByRole('button', { name: 'Почати гру' }));
  await user.click(screen.getByRole('button', { name: /Поїхали/ }));
  await user.click(screen.getByRole('button', { name: 'Я Аня, показати' }));
  drawLine();
  await user.click(screen.getByRole('button', { name: /Готово, сховати/ }));
  await user.click(screen.getByRole('button', { name: 'Я Богдан, показати' }));

  view.unmount();
  render(
    <RosterProvider>
      <TelephoneGame onExit={() => {}} />
    </RosterProvider>,
  );
  expect(screen.getByRole('button', { name: 'Я Богдан, показати' })).toBeInTheDocument();
  expect(screen.getByLabelText('Хід 2 з 9')).toBeInTheDocument();
});
