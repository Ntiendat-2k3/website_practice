import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeSwitcher } from './theme-switcher';

describe('ThemeSwitcher', () => {
  it('exposes an accessible action', () => {
    render(<ThemeSwitcher />);
    expect(screen.getByRole('button', { name: /chuyển sang giao diện tối/i })).toBeTruthy();
  });
});
