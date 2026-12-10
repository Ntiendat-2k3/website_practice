import { Op } from 'sequelize';
import type { DemoItem, DemoItemInput, DemoItemQuery, DemoItemUpdate } from '@starter/shared';
import { DemoItemModel } from '../../../database/models/demo-item.model.js';
import type { DemoItemRepository } from '../domain/demo-item-repository.js';

function toDto(model: DemoItemModel): DemoItem {
  return {
    id: model.id, ownerId: model.ownerId, title: model.title,
    description: model.description ?? null, status: model.status,
    createdAt: model.createdAt.toISOString(), updatedAt: model.updatedAt.toISOString(),
  };
}

export class SequelizeDemoItemRepository implements DemoItemRepository {
  async list(ownerId: string, query: DemoItemQuery) {
    const escaped = query.search?.replace(/[\\%_]/g, '\\$&');
    const where = {
      ownerId,
      ...(query.status ? { status: query.status } : {}),
      ...(escaped ? { title: { [Op.iLike]: `%${escaped}%` } } : {}),
    };
    const { rows, count } = await DemoItemModel.findAndCountAll({
      where, order: [[query.sortBy, query.sortOrder.toUpperCase()]],
      limit: query.pageSize, offset: (query.page - 1) * query.pageSize,
    });
    return { items: rows.map(toDto), meta: { page: query.page, pageSize: query.pageSize, total: count, totalPages: Math.ceil(count / query.pageSize) } };
  }
  async find(ownerId: string, id: string) {
    const row = await DemoItemModel.findOne({ where: { id, ownerId } });
    return row ? toDto(row) : null;
  }
  async create(ownerId: string, input: DemoItemInput) {
    const row = await DemoItemModel.create({ ownerId, ...input });
    return toDto(row);
  }
  async update(ownerId: string, id: string, input: DemoItemUpdate) {
    const row = await DemoItemModel.findOne({ where: { id, ownerId } });
    if (!row) return null;
    await row.update({
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
    });
    return toDto(row);
  }
  async delete(ownerId: string, id: string) {
    return (await DemoItemModel.destroy({ where: { id, ownerId } })) > 0;
  }
}
