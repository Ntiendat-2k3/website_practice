import { Op, type WhereOptions } from 'sequelize';
import type { AlgorithmDetail, AlgorithmInput, AlgorithmListQuery, AlgorithmSummary } from '@starter/shared';
import { AlgorithmModel } from '../../../database/models/algorithm.model.js';
import type { AlgorithmRepository } from '../domain/algorithm-repository.js';

function toSummary(row: AlgorithmModel): AlgorithmSummary {
  return {
    id: row.id,
    ownerId: row.ownerId,
    title: row.title,
    topic: row.topic,
    description: row.description,
    fileName: row.fileName,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toDetail(row: AlgorithmModel): AlgorithmDetail {
  return { ...toSummary(row), htmlContent: row.htmlContent };
}

/** Triển khai kho lưu trữ mô phỏng thuật toán bằng Sequelize và ánh xạ về DTO thuần. */
export class SequelizeAlgorithmRepository implements AlgorithmRepository {
  async list(query: AlgorithmListQuery): Promise<AlgorithmSummary[]> {
    const filters: WhereOptions[] = [];
    if (query.search) {
      filters.push({
        [Op.or]: [
          { title: { [Op.iLike]: `%${query.search}%` } },
          { topic: { [Op.iLike]: `%${query.search}%` } },
          { description: { [Op.iLike]: `%${query.search}%` } },
        ],
      });
    }
    if (query.topic) filters.push({ topic: query.topic });
    const rows = await AlgorithmModel.findAll({
      where: filters.length ? { [Op.and]: filters } : {},
      attributes: ['id', 'ownerId', 'title', 'topic', 'description', 'fileName', 'createdAt', 'updatedAt'],
      order: [['updatedAt', 'DESC']],
    });
    return rows.map(toSummary);
  }

  async find(id: string): Promise<AlgorithmDetail | null> {
    const row = await AlgorithmModel.findByPk(id);
    return row ? toDetail(row) : null;
  }

  async create(ownerId: string, input: AlgorithmInput): Promise<AlgorithmDetail> {
    const row = await AlgorithmModel.create({
      ownerId,
      title: input.title,
      topic: input.topic,
      description: input.description,
      fileName: input.fileName,
      htmlContent: input.htmlContent,
    });
    return toDetail(row);
  }

  async update(id: string, input: AlgorithmInput): Promise<AlgorithmDetail | null> {
    const row = await AlgorithmModel.findByPk(id);
    if (!row) return null;
    await row.update({
      title: input.title,
      topic: input.topic,
      description: input.description,
      fileName: input.fileName,
      htmlContent: input.htmlContent,
    });
    return toDetail(row);
  }

  async delete(id: string): Promise<boolean> {
    return (await AlgorithmModel.destroy({ where: { id } })) > 0;
  }
}
