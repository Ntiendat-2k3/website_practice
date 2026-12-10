import { ALGORITHM_MAX_HTML_BYTES } from '@starter/shared';

const previewPolicy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'; object-src 'none'">`;

/** Kiểm tra tệp HTML UTF-8 hợp lệ để chạy an toàn trong iframe sandbox. */
export function validateAlgorithmHtml(name: string, size: number, html: string): string | null {
  if (!/\.html?$/i.test(name)) return 'Chỉ nhận file .html hoặc .htm.';
  if (size > ALGORITHM_MAX_HTML_BYTES) return 'File HTML không được vượt quá 2 MB.';
  if (!html.trim()) return 'File HTML đang trống.';
  return null;
}

/** Đọc UTF-8 và xác thực nội dung tệp HTML trước khi xem trước hoặc lưu lên máy chủ. */
export async function readAlgorithmHtmlFile(file: File): Promise<{ fileName: string; htmlContent: string }> {
  const precheck = validateAlgorithmHtml(file.name, file.size, 'placeholder');
  if (precheck) throw new Error(precheck);
  let htmlContent: string;
  try {
    htmlContent = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
  } catch {
    throw new Error('Không đọc được file HTML UTF-8.');
  }
  const error = validateAlgorithmHtml(file.name, file.size, htmlContent);
  if (error) throw new Error(error);
  return { fileName: file.name, htmlContent };
}

/** Đặt chính sách nội dung trước HTML nhập để không thể lách qua head giả trong file. */
export function buildPreviewDocument(html: string): string {
  return `<!doctype html><html><head>${previewPolicy}</head><body>${html}</body></html>`;
}
