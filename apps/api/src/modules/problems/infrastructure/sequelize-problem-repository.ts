import { Op, type Transaction, type WhereOptions } from 'sequelize';
import {
  resolveProblemClassroomIds,
  type ProblemAttemptStatus,
  type ProblemDraft,
  type ProblemListQuery,
  type ProblemPage,
  type ProblemRunResult,
  type ProblemSubmissionSummary,
  type ProblemSummary,
} from '@starter/shared';
import { ProblemModel, ProblemRevisionModel } from '../../../database/models/problem.model.js';
import { ProblemClassroomModel } from '../../../database/models/problem-classroom.model.js';
import { ClassroomModel } from '../../../database/models/classroom.model.js';
import { ClassMemberModel } from '../../../database/models/class-member.model.js';
import { ProblemSubmissionModel } from '../../../database/models/problem-submission.model.js';
import type { ProblemRecord, ProblemRepository } from '../domain/problem-repository.js';

function toSummary(row: ProblemModel, myStatus?: ProblemAttemptStatus): ProblemSummary {
  return {
    id: row.id, ownerId: row.ownerId, slug: row.slug, title: row.title,
    difficulty: row.difficulty, topic: row.topic, tags: row.tags,
    visibility: row.visibility, status: row.status,
    currentVersion: row.currentVersion, publishedVersion: row.publishedVersion,
    ...(myStatus ? { myStatus } : {}),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toSubmissionSummary(row: ProblemSubmissionModel): ProblemSubmissionSummary {
  return {
    id: row.id,
    problemId: row.problemId,
    status: row.status,
    passedCount: row.passedCount,
    totalCount: row.totalCount,
    score: row.score,
    maxScore: row.maxScore,
    durationMs: row.durationMs,
    createdAt: row.createdAt.toISOString(),
  };
}

function toRecord(row: ProblemModel): ProblemRecord {
  return { ...toSummary(row), classroomId: row.classroomId };
}

async function syncProblemClassrooms(problemId: string, classroomIds: string[], transaction: Transaction): Promise<void> {
  await ProblemClassroomModel.destroy({ where: { problemId }, transaction });
  if (classroomIds.length > 0) {
    await ProblemClassroomModel.bulkCreate(
      classroomIds.map((classroomId) => ({ problemId, classroomId })),
      { transaction },
    );
  }
}

/** Mọi truy vấn danh sách và chi tiết đều được lọc theo lớp được gán hoặc quyền sở hữu giáo viên. */
export class SequelizeProblemRepository implements ProblemRepository {
  async list(userId: string, isAdmin: boolean, query: ProblemListQuery): Promise<ProblemPage> {
    const empty = { items: [], total: 0, page: query.page, pageSize: query.pageSize };
    let access: WhereOptions;

    if (query.mine === 'true') {
      access = { ownerId: userId };
    } else if (query.classroomId) {
      const canViewClass = isAdmin
        || Boolean(await ClassroomModel.findOne({ where: { id: query.classroomId, ownerId: userId }, attributes: ['id'] }))
        || Boolean(await ClassMemberModel.findOne({ where: { classroomId: query.classroomId, userId, status: 'active' }, attributes: ['classroomId'] }));
      if (!canViewClass) return empty;
      const assignments = await ProblemClassroomModel.findAll({
        where: { classroomId: query.classroomId },
        attributes: ['problemId'],
      });
      const assignedIds = assignments.map((item) => item.problemId);
      if (assignedIds.length === 0) return empty;
      access = { status: 'published', id: { [Op.in]: assignedIds } };
    } else if (isAdmin) {
      access = {};
    } else {
      const [memberships, ownedClasses] = await Promise.all([
        ClassMemberModel.findAll({ where: { userId, status: 'active' }, attributes: ['classroomId'] }),
        ClassroomModel.findAll({ where: { ownerId: userId }, attributes: ['id'] }),
      ]);
      const classIds = [...new Set([...memberships.map((m) => m.classroomId), ...ownedClasses.map((c) => c.id)])];
      if (classIds.length === 0) return empty;
      const assignments = await ProblemClassroomModel.findAll({
        where: { classroomId: { [Op.in]: classIds } },
        attributes: ['problemId'],
      });
      const assignedIds = [...new Set(assignments.map((item) => item.problemId))];
      if (assignedIds.length === 0) return empty;
      access = { status: 'published', id: { [Op.in]: assignedIds } };
    }

    const filters: WhereOptions[] = [access];
    if (query.search) filters.push({ [Op.or]: [{ title: { [Op.iLike]: `%${query.search}%` } }, { slug: { [Op.iLike]: `%${query.search}%` } }] });
    if (query.topic) filters.push({ topic: query.topic });
    if (query.difficulty) filters.push({ difficulty: query.difficulty });
    const { rows, count } = await ProblemModel.findAndCountAll({
      where: { [Op.and]: filters }, order: [['updatedAt', 'DESC']],
      limit: query.pageSize, offset: (query.page - 1) * query.pageSize,
    });
    const statusMap = new Map<string, ProblemAttemptStatus>();
    if (rows.length > 0) {
      const submissions = await ProblemSubmissionModel.findAll({
        where: { userId, problemId: { [Op.in]: rows.map((row) => row.id) } },
        attributes: ['problemId', 'status'],
      });
      for (const sub of submissions) {
        const current = statusMap.get(sub.problemId);
        if (sub.status === 'passed') {
          statusMap.set(sub.problemId, 'passed');
        } else if (current !== 'passed') {
          statusMap.set(sub.problemId, 'attempted');
        }
      }
    }
    return {
      items: rows.map((row) => toSummary(row, statusMap.get(row.id) ?? 'not_started')),
      total: count,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async find(identifier: string): Promise<ProblemRecord | null> {
    const row = await ProblemModel.findOne({ where: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier) ? { id: identifier } : { slug: identifier } });
    return row ? toRecord(row) : null;
  }

  async revision(problemId: string, version: number): Promise<ProblemDraft | null> {
    const row = await ProblemRevisionModel.findOne({ where: { problemId, version } });
    return row?.snapshot ?? null;
  }

  async assignedClassroomIds(problemId: string): Promise<string[]> {
    const rows = await ProblemClassroomModel.findAll({ where: { problemId }, attributes: ['classroomId'] });
    return rows.map((row) => row.classroomId);
  }

  async canMemberAccess(problemId: string, userId: string): Promise<boolean> {
    const assignments = await ProblemClassroomModel.findAll({ where: { problemId }, attributes: ['classroomId'] });
    if (assignments.length === 0) return false;
    const classroomIds = assignments.map((item) => item.classroomId);
    const activeMembership = await ClassMemberModel.findOne({
      where: { classroomId: { [Op.in]: classroomIds }, userId, status: 'active' },
      attributes: ['classroomId'],
    });
    return Boolean(activeMembership);
  }

  async ownsClassroom(classroomId: string, userId: string): Promise<boolean> {
    return Boolean(await ClassroomModel.findOne({ where: { id: classroomId, ownerId: userId, status: 'active' }, attributes: ['id'] }));
  }

  async activeClassroom(classroomId: string): Promise<boolean> {
    return Boolean(await ClassroomModel.findOne({ where: { id: classroomId, status: 'active' }, attributes: ['id'] }));
  }

  async belongsToClassroom(classroomId: string, userId: string): Promise<boolean> {
    return Boolean(await ClassMemberModel.findOne({ where: { classroomId, userId, status: 'active' }, attributes: ['classroomId'] }));
  }

  async create(ownerId: string, draft: ProblemDraft): Promise<ProblemRecord> {
    const classroomIds = resolveProblemClassroomIds(draft);
    return ProblemModel.sequelize!.transaction(async (transaction) => {
      const row = await ProblemModel.create({
        ownerId, slug: draft.slug, title: draft.title, difficulty: draft.difficulty,
        topic: draft.topic, tags: draft.tags, visibility: draft.visibility,
        classroomId: classroomIds[0] ?? null,
      }, { transaction });
      await ProblemRevisionModel.create({ problemId: row.id, version: 1, snapshot: draft }, { transaction });
      await syncProblemClassrooms(row.id, classroomIds, transaction);
      return toRecord(row);
    });
  }

  async save(id: string, expectedVersion: number, draft: ProblemDraft): Promise<ProblemRecord | 'conflict'> {
    const classroomIds = resolveProblemClassroomIds(draft);
    return ProblemModel.sequelize!.transaction(async (transaction) => {
      const row = await ProblemModel.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!row || row.currentVersion !== expectedVersion || row.status === 'archived') return 'conflict';
      const version = expectedVersion + 1;
      await ProblemRevisionModel.create({ problemId: id, version, snapshot: draft }, { transaction });
      if (!row.publishedVersion) {
        await row.update({
          currentVersion: version,
          slug: draft.slug, title: draft.title, difficulty: draft.difficulty,
          topic: draft.topic, tags: draft.tags, visibility: draft.visibility,
          classroomId: classroomIds[0] ?? null,
        }, { transaction });
        await syncProblemClassrooms(id, classroomIds, transaction);
      } else {
        await row.update({ currentVersion: version }, { transaction });
      }
      return toRecord(row);
    });
  }

  async publish(id: string, expectedVersion: number): Promise<ProblemRecord | 'conflict'> {
    return ProblemModel.sequelize!.transaction(async (transaction) => {
      const row = await ProblemModel.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!row || row.currentVersion !== expectedVersion || row.status === 'archived') return 'conflict';
      const revision = await ProblemRevisionModel.findOne({ where: { problemId: id, version: expectedVersion }, transaction });
      if (!revision) return 'conflict';
      const draft = revision.snapshot;
      const classroomIds = resolveProblemClassroomIds(draft);
      await row.update({
        slug: draft.slug, title: draft.title, difficulty: draft.difficulty,
        topic: draft.topic, tags: draft.tags, visibility: draft.visibility,
        classroomId: classroomIds[0] ?? null, status: 'published', publishedVersion: expectedVersion,
      }, { transaction });
      await syncProblemClassrooms(id, classroomIds, transaction);
      return toRecord(row);
    });
  }

  async archive(id: string): Promise<ProblemRecord> {
    const row = await ProblemModel.findByPk(id);
    if (!row) throw new Error('Problem disappeared during archive');
    await row.update({ status: 'archived' });
    return toRecord(row);
  }

  async createSubmission({
    problemId,
    userId,
    code,
    result,
  }: {
    problemId: string;
    userId: string;
    code: string;
    result: ProblemRunResult;
  }): Promise<ProblemSubmissionSummary> {
    const row = await ProblemSubmissionModel.create({
      problemId,
      userId,
      code,
      status: result.status,
      passedCount: result.passedCount,
      totalCount: result.totalCount,
      score: result.score,
      maxScore: result.maxScore,
      durationMs: result.durationMs,
      result,
    });
    return toSubmissionSummary(row);
  }

  async listSubmissions(problemId: string, userId: string): Promise<ProblemSubmissionSummary[]> {
    const rows = await ProblemSubmissionModel.findAll({
      where: { problemId, userId },
      order: [['createdAt', 'DESC']],
      limit: 10,
    });
    return rows.map(toSubmissionSummary);
  }
}
