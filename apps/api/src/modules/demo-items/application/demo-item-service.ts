import type { DemoItemInput, DemoItemQuery, DemoItemUpdate } from '@starter/shared';
import { ERROR_CODES } from '@starter/shared';
import { AppError } from '../../../common/errors/app-error.js';
import type { DemoItemRepository } from '../domain/demo-item-repository.js';

/** Chỉ thao tác trên bản ghi thuộc chủ sở hữu đã được middleware xác thực. */
export class DemoItemService {
  constructor(private readonly repository: DemoItemRepository) {}

  list(ownerId: string, query: DemoItemQuery) { return this.repository.list(ownerId, query); }
  create(ownerId: string, input: DemoItemInput) { return this.repository.create(ownerId, input); }
  async find(ownerId: string, id: string) {
    const item = await this.repository.find(ownerId, id);
    if (!item) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Item not found');
    return item;
  }
  async update(ownerId: string, id: string, input: DemoItemUpdate) {
    const item = await this.repository.update(ownerId, id, input);
    if (!item) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Item not found');
    return item;
  }
  async delete(ownerId: string, id: string) {
    if (!await this.repository.delete(ownerId, id)) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Item not found');
  }
}
