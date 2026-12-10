import { Op } from 'sequelize';
import { PracticeSubmissionModel } from '../../../database/models/practice-submission.model.js';
import { ProblemSubmissionModel } from '../../../database/models/problem-submission.model.js';
import { ProblemModel } from '../../../database/models/problem.model.js';
import type { LearningProgressRepository, UserActivityRecord } from '../domain/learning-progress-repository.js';

/** Truy vấn lịch sử nộp bài tập và luyện đề của người dùng từ PostgreSQL. */
export class SequelizeLearningProgressRepository implements LearningProgressRepository {
  async getActivity(userId: string): Promise<UserActivityRecord> {
    const [problemSubs, practiceSubs] = await Promise.all([
      ProblemSubmissionModel.findAll({
        where: { userId },
        attributes: ['problemId', 'status', 'createdAt'],
      }),
      PracticeSubmissionModel.findAll({
        where: { userId },
        attributes: ['practiceSetId', 'createdAt'],
      }),
    ]);

    const problemIds = [...new Set(problemSubs.map((item) => item.problemId))];
    const problems = problemIds.length > 0
      ? await ProblemModel.findAll({
          where: { id: { [Op.in]: problemIds } },
          attributes: ['id', 'topic'],
        })
      : [];
    const topicMap = new Map(problems.map((problem) => [problem.id, problem.topic]));

    return {
      problemSubmissions: problemSubs.map((item) => ({
        problemId: item.problemId,
        topic: topicMap.get(item.problemId) ?? '',
        status: item.status,
        createdAt: item.createdAt,
      })),
      practiceSubmissions: practiceSubs.map((item) => ({
        practiceSetId: item.practiceSetId,
        createdAt: item.createdAt,
      })),
    };
  }
}
