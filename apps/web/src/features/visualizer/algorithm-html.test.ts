import { describe, expect, it } from 'vitest';
import { buildPreviewDocument, validateAlgorithmHtml } from './algorithm-html';

describe('nhập HTML mô tả thuật toán', () => {
  it('giới hạn loại file, dung lượng và nội dung', () => {
    expect(validateAlgorithmHtml('bubble-sort.html', 100, '<h1>Bubble Sort</h1>')).toBeNull();
    expect(validateAlgorithmHtml('algorithm.txt', 100, '<h1>Test</h1>')).toMatch(/\.html/);
    expect(validateAlgorithmHtml('algorithm.html', 2 * 1024 * 1024 + 1, '<h1>Test</h1>')).toMatch(/2 MB/);
    expect(validateAlgorithmHtml('algorithm.html', 0, '  ')).toMatch(/trống/);
  });

  it('đặt chính sách cô lập trước nội dung HTML và hỗ trợ đoạn HTML', () => {
    const full = buildPreviewDocument('<!doctype html><html><head><title>Demo</title></head><body><script>window.ready = true</script></body></html>');
    expect(full.indexOf('Content-Security-Policy')).toBeLessThan(full.indexOf('<title>'));
    expect(full).toContain("connect-src 'none'");
    expect(buildPreviewDocument('<h1>Mô phỏng</h1>')).toContain('<body><h1>Mô phỏng</h1></body>');
  });
});
