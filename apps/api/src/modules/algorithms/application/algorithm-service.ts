import { ERROR_CODES, type AlgorithmInput, type AlgorithmListQuery } from '@starter/shared';
import { AppError } from '../../../common/errors/app-error.js';
import type { AuthUser } from '../../../infrastructure/auth/middleware.js';
import type { AlgorithmRepository } from '../domain/algorithm-repository.js';

/** Quản lý thư viện mô phỏng thuật toán HTML: mọi tài khoản xem/tìm kiếm, chỉ admin thêm/sửa/xóa. */
export class AlgorithmService {
  constructor(private readonly repository: AlgorithmRepository) {}

  list(query: AlgorithmListQuery) {
    return this.repository.list(query);
  }

  async detail(id: string) {
    const item = await this.repository.find(id);
    if (!item) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Algorithm not found');
    return item;
  }

  create(user: AuthUser, input: AlgorithmInput) {
    return this.repository.create(user.id, input);
  }

  async update(id: string, input: AlgorithmInput) {
    const item = await this.repository.update(id, input);
    if (!item) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Algorithm not found');
    return item;
  }

  async remove(id: string) {
    const deleted = await this.repository.delete(id);
    if (!deleted) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Algorithm not found');
  }
}
