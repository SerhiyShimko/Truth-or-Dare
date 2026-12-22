import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RosterProvider } from '../../shared/roster/RosterProvider';
import TruthOrDareGame from './TruthOrDareGame';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('players', JSON.stringify(['Аня', 'Богдан']));
});

test('пакети зі смайликами, картка перевертається, реакція після ходу', async () => {
  const user = userEvent.setup();
  render(
    <RosterProvider>
      <TruthOrDareGame />
    </RosterProvider>,
  );

  expect(screen.getByText('😂')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Зняти всі' }));
  expect(screen.getByRole('button', { name: 'Почати гру' })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Обрати всі' }));
  await user.click(screen.getByRole('button', { name: 'Почати гру' }));

  expect(screen.getByText('Хід гравця')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /ДІЯ/ }));
  await user.click(screen.getByRole('button', { name: /Натисни, щоб перевернути/ }));
  expect(screen.getByRole('button', { name: /Засікти 30 с/ })).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /Виконано \+1/ }));
  expect(
    screen.getByText(/Легенда|сміливість|Без питань|Так тримати|Блискуче/),
  ).toBeInTheDocument();
  expect(screen.getAllByText('⭐ 1').length).toBeGreaterThan(0);
});
