import { describe, expect, it } from 'vitest';
import { detectSolutionFormat, formatFileSize, parseAndValidateSolutionFile, validateSolutionBytes } from './solution-file';

describe('teacher solution file validation', () => {
  it('detects supported extensions and rejects unsupported ones', () => {
    expect(detectSolutionFormat('dap-an.md')).toBe('markdown');
    expect(detectSolutionFormat('DAP-AN.MARKDOWN')).toBe('markdown');
    expect(detectSolutionFormat('bai-giai.pdf')).toBe('pdf');
    expect(detectSolutionFormat('bai-giai.docx')).toBe('docx');
    expect(detectSolutionFormat('bai-giai.doc')).toBe('doc');
    expect(detectSolutionFormat('script.exe')).toBeNull();
    expect(detectSolutionFormat('page.html')).toBeNull();
  });

  it('validates magic bytes for PDF, DOCX, DOC, and UTF-8 Markdown', async () => {
    const mdFile = new File(['# Đáp án\n```python\nprint(1)\n```'], 'solution.md', { type: 'text/markdown' });
    await expect(parseAndValidateSolutionFile(mdFile)).resolves.toMatchObject({
      format: 'markdown',
      fileName: 'solution.md',
    });

    const pdfFile = new File([new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34])], 'solution.pdf', { type: 'application/pdf' });
    await expect(parseAndValidateSolutionFile(pdfFile)).resolves.toMatchObject({
      format: 'pdf',
      mimeType: 'application/pdf',
    });

    const docxFile = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04])], 'solution.docx');
    await expect(parseAndValidateSolutionFile(docxFile)).resolves.toMatchObject({
      format: 'docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    const fakePdf = new File([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])], 'fake.pdf');
    await expect(parseAndValidateSolutionFile(fakePdf)).rejects.toThrow('PDF');

    expect(validateSolutionBytes('doc', new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]))).toBeNull();
    expect(validateSolutionBytes('doc', new Uint8Array([0x00, 0x01, 0x02, 0x03]))).not.toBeNull();
  });

  it('formats file sizes clearly', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.0 MB');
  });
});
