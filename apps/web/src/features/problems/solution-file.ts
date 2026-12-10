import { SOLUTION_MAX_FILE_BYTES, SOLUTION_MIME_TYPES, type ProblemSolution } from '@starter/shared';

export type SolutionFormat = ProblemSolution['format'];

const MARKDOWN_MAX_CHARS = 100_000;

/** Xác định định dạng file đáp án hợp lệ từ tên tệp tải lên. */
export function detectSolutionFormat(fileName: string): SolutionFormat | null {
  const lower = fileName.trim().toLowerCase();
  if (/\.(md|markdown)$/.test(lower)) return 'markdown';
  if (/\.pdf$/.test(lower)) return 'pdf';
  if (/\.docx$/.test(lower)) return 'docx';
  if (/\.doc$/.test(lower)) return 'doc';
  return null;
}

/** Kiểm tra chữ ký byte đầu tệp để tránh nhận sai định dạng chỉ qua phần mở rộng. */
export function validateSolutionBytes(format: SolutionFormat, bytes: Uint8Array): string | null {
  if (bytes.byteLength === 0) return 'Tệp đáp án đang trống.';
  if (format === 'markdown') {
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (!text.trim()) return 'Tệp Markdown không có nội dung.';
      if (text.length > MARKDOWN_MAX_CHARS) return 'Tệp Markdown vượt quá 100.000 ký tự.';
      return null;
    } catch {
      return 'Tệp Markdown phải dùng bảng mã UTF-8 hợp lệ.';
    }
  }
  if (format === 'pdf') {
    const isPdf = bytes.byteLength >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d;
    return isPdf ? null : 'Tệp không đúng định dạng PDF hợp lệ.';
  }
  if (format === 'docx') {
    const isZip = bytes.byteLength >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b;
    return isZip ? null : 'Tệp .docx không hợp lệ.';
  }
  const isOle = bytes.byteLength >= 4 && bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0;
  const isRtf = bytes.byteLength >= 5 && bytes[0] === 0x7b && bytes[1] === 0x5c && bytes[2] === 0x72 && bytes[3] === 0x74 && bytes[4] === 0x66;
  return isOle || isRtf ? null : 'Tệp .doc không hợp lệ.';
}

export type ParsedSolutionFile =
  | { format: 'markdown'; fileName: string; contentMd: string }
  | { format: 'pdf' | 'docx' | 'doc'; fileName: string; mimeType: (typeof SOLUTION_MIME_TYPES)[keyof typeof SOLUTION_MIME_TYPES]; sizeBytes: number };

/** Kiểm tra toàn diện tệp đáp án trước khi lưu vào bản nháp hoặc tải lên Storage. */
export async function parseAndValidateSolutionFile(file: File): Promise<ParsedSolutionFile> {
  const format = detectSolutionFormat(file.name);
  if (!format) throw new Error('Chỉ hỗ trợ tệp đáp án .md, .markdown, .pdf, .docx hoặc .doc.');
  if (file.size <= 0) throw new Error('Tệp đáp án đang trống.');
  if (file.size > SOLUTION_MAX_FILE_BYTES) throw new Error('Kích thước tệp đáp án tối đa 10 MB.');

  const bytes = new Uint8Array(await file.arrayBuffer());
  const byteError = validateSolutionBytes(format, bytes);
  if (byteError) throw new Error(byteError);

  if (format === 'markdown') {
    return { format: 'markdown', fileName: file.name, contentMd: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  }
  return {
    format,
    fileName: file.name,
    mimeType: SOLUTION_MIME_TYPES[format],
    sizeBytes: file.size,
  };
}

export function formatFileSize(sizeBytes: number): string {
  if (sizeBytes < 1024) return `${sizeBytes} B`;
  if (sizeBytes < 1024 * 1024) return `${Math.ceil(sizeBytes / 1024)} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}
