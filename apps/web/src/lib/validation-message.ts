import type { z } from 'zod';

/** Chuyển lỗi ràng buộc từ schema dùng chung thành gợi ý nhập liệu tiếng Việt. */
export function validationMessage(issue: z.ZodIssue): string {
  if (issue.code === 'too_small') {
    return Number(issue.minimum) <= 1 ? 'Vui lòng nhập thông tin này.' : `Vui lòng nhập ít nhất ${issue.minimum} ký tự.`;
  }
  if (issue.code === 'too_big') return `Không được vượt quá ${issue.maximum} ký tự.`;
  if (issue.code === 'invalid_type') return 'Vui lòng nhập thông tin này.';
  return 'Giá trị chưa hợp lệ. Vui lòng kiểm tra lại.';
}
