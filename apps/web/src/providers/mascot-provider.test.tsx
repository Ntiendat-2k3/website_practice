import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MascotProvider, useMascot } from './mascot-provider';
import { MascotBuddy } from '../components/layout/mascot-buddy';

function TriggerHarness() {
  const { mood, celebrate, react } = useMascot();
  return (
    <div>
      <span data-testid="mood">{mood}</span>
      <button type="button" onClick={() => celebrate('Đã nộp bài!')}>
        Celebrate
      </button>
      <button type="button" onClick={() => react('shy', 'Che mắt')}>
        Shy
      </button>
    </div>
  );
}

describe('MascotProvider and MascotBuddy', () => {
  it('switches mood and displays speech on celebration and click', () => {
    render(
      <MascotProvider>
        <TriggerHarness />
        <MascotBuddy />
      </MascotProvider>,
    );

    expect(screen.getByTestId('mood').textContent).toBe('idle');

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Shy' }));
    });
    expect(screen.getByTestId('mood').textContent).toBe('shy');
    expect(screen.getByRole('status').textContent).toBe('Che mắt');

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Celebrate' }));
    });
    expect(screen.getByTestId('mood').textContent).toBe('celebrate');
    expect(screen.getByRole('status').textContent).toBe('Đã nộp bài!');

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /bé py linh vật/i }));
    });
    expect(screen.getByTestId('mood').textContent).toBe('celebrate');
  });
});
