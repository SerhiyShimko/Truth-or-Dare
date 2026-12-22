import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

// Прогріваємо ліниві модулі ігор, щоб перший відкритий екран не впирався в тайм-аут.
beforeAll(async () => {
  await Promise.all([
    import('./games/truth-or-dare/TruthOrDareGame'),
    import('./games/smishniava/SmishniavaGame'),
    import('./games/story/StoryGame'),
    import('./games/who-said/WhoSaidGame'),
    import('./games/telephone/TelephoneGame'),
    import('./games/mafia/MafiaGame'),
    import('./games/secret-words/SecretWordsGame'),
  ]);
}, 30000);

beforeEach(() => localStorage.clear());

test('з меню відкривається «Правда чи дія» і можна повернутися', async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Ігри для компанії' })).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /Правда чи дія/ }));
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Правда чи дія' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Почати гру' })).toBeDisabled();

  await user.click(screen.getByRole('button', { name: '← Меню' }));
  expect(screen.getByRole('heading', { name: 'Ігри для компанії' })).toBeInTheDocument();
});

test('з меню відкривається «Смішнява»', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Смішнява/ }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Смішнява' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Почати гру' })).toBeDisabled();
});

test('з меню відкривається «Продовж історію»', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Продовж історію/ }));
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Продовж історію' }),
  ).toBeInTheDocument();
});

test('з меню відкривається «Хто це сказав?»', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Хто це сказав/ }));
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Хто це сказав?' }),
  ).toBeInTheDocument();
});

test('імена вводяться в меню один раз і є в кожній грі', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  for (const name of ['Аня', 'Богдан', 'Віра']) {
    await user.type(screen.getByPlaceholderText("Ім'я гравця"), `${name}{Enter}`);
  }

  await user.click(screen.getByRole('button', { name: /Смішнява/ }));
  await screen.findByRole('heading', { level: 1, name: 'Смішнява' });
  expect(screen.getByText('Віра')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Почати гру' })).toBeEnabled();

  // Видалення в грі змінює спільний список.
  await user.click(screen.getByRole('button', { name: 'Прибрати Віра' }));
  await user.click(screen.getByRole('button', { name: '← Меню' }));
  await user.click(screen.getByRole('button', { name: /Правда чи дія/ }));
  await screen.findByRole('heading', { level: 1, name: 'Правда чи дія' });
  expect(screen.getByText('Богдан')).toBeInTheDocument();
  expect(screen.queryByText('Віра')).not.toBeInTheDocument();

  // Після перезавантаження сторінки список на місці.
  unmount();
  render(<App />);
  await screen.findByRole('heading', { level: 1, name: 'Правда чи дія' });
  expect(screen.getByText('Аня')).toBeInTheDocument();
});

test('з меню відкривається «Зіпсований телефон»', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Зіпсований телефон/ }));
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Зіпсований телефон' }),
  ).toBeInTheDocument();
});

test('з меню відкривається «Мафія»', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Мафія/ }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Мафія' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Далі: версія гри/ })).toBeDisabled();
});

test('з меню відкриваються «Підставні слова»', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Підставні слова/ }));
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Підставні слова' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Далі: сценарій шоу/ })).toBeDisabled();
});

test('«Почати заново» у верхній панелі: лише під час гри й з підтвердженням', async () => {
  localStorage.setItem('players', JSON.stringify(['Аня', 'Богдан']));
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Правда чи дія/ }));
  await screen.findByRole('heading', { level: 1, name: 'Правда чи дія' });
  // На екрані налаштувань перезапускати нічого.
  expect(screen.queryByRole('button', { name: /Заново/ })).toBeNull();

  await user.click(screen.getByRole('button', { name: 'Почати гру' }));
  expect(screen.queryByRole('button', { name: 'Почати гру' })).toBeNull();

  await user.click(screen.getByRole('button', { name: /Заново/ }));
  await user.click(screen.getByRole('button', { name: 'Скасувати' }));
  expect(screen.queryByRole('button', { name: 'Почати гру' })).toBeNull();

  await user.click(screen.getByRole('button', { name: /Заново/ }));
  await user.click(screen.getByRole('button', { name: 'Так, почати заново' }));
  expect(screen.getByRole('button', { name: 'Почати гру' })).toBeEnabled();
  expect(screen.queryByRole('button', { name: /Заново/ })).toBeNull();
});

test('«Почати заново» працює і в іграх на редукторі («Підставні слова»)', async () => {
  localStorage.setItem('players', JSON.stringify(['Аня', 'Богдан']));
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /Підставні слова/ }));
  await user.click(await screen.findByRole('button', { name: /Далі: сценарій шоу/ }));
  await user.click(screen.getByRole('button', { name: /Почати шоу/ }));
  expect(screen.getByRole('button', { name: /Починаємо шоу/ })).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /Заново/ }));
  await user.click(screen.getByRole('button', { name: 'Так, почати заново' }));
  expect(screen.getByRole('button', { name: /Далі: сценарій шоу/ })).toBeEnabled();
});
