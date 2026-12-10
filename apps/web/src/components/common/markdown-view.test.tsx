import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownView } from './markdown-view';

describe('MarkdownView', () => {
  it('renders GFM tables while removing scripts and unsafe links', async () => {
    const { container } = render(<MarkdownView source={'| Cột | Giá trị |\n| --- | --- |\n| A | 1 |\n\n![Minh họa](https://example.test/demo.png)\n\n<script>window.hacked = true</script>\n\n[Nhấn](javascript:alert(1))'} />);
    await waitFor(() => expect(screen.getByRole('table')).toBeTruthy());
    expect(screen.getByText('Giá trị')).toBeTruthy();
    const img = container.querySelector('img');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('decoding')).toBe('async');
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('a')?.getAttribute('href') ?? '').not.toMatch(/^javascript:/i);
  });
});
