import { act, render, screen } from '@testing-library/react';
import { TurnTimer } from './TurnTimer';

afterEach(() => vi.useRealTimers());

test('відлічує час і викликає onExpire рівно один раз', () => {
  vi.useFakeTimers();
  const onExpire = vi.fn();
  render(<TurnTimer seconds={3} sound={false} onExpire={onExpire} />);
  expect(screen.getByText('⏱ 3 с')).toBeInTheDocument();

  act(() => vi.advanceTimersByTime(1100));
  expect(screen.getByText('⏱ 2 с')).toBeInTheDocument();
  expect(onExpire).not.toHaveBeenCalled();

  act(() => vi.advanceTimersByTime(5000));
  expect(onExpire).toHaveBeenCalledTimes(1);
});
