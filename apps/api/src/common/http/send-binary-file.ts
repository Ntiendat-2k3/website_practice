import type { Response } from 'express';

/** Gửi tệp nhị phân an toàn với header chống đoán MIME và không cache công khai. */
export function sendBinaryFile(response: Response, fileName: string, mimeType: string, content: Buffer): void {
  const asciiFallback = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  response.setHeader('Content-Type', mimeType);
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Cache-Control', 'private, no-store');
  response.setHeader('Content-Disposition', `inline; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(fileName)}`);
  response.send(content);
}
