import { render, screen } from '@testing-library/react';
import { App } from './App';

beforeEach(() => localStorage.clear());

test('показує екран налаштувань гри', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: 'Правда чи дія' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Почати гру' })).toBeDisabled();
});
