export type UserActivityRecord = {
  problemSubmissions: Array<{
    problemId: string;
    topic: string;
    status: 'passed' | 'partial' | 'failed' | 'error';
    createdAt: Date;
  }>;
  practiceSubmissions: Array<{
    practiceSetId: string;
    createdAt: Date;
  }>;
};

/** Nguồn đọc lịch sử nộp bài để tính chuỗi ngày học và huy hiệu cá nhân. */
export interface LearningProgressRepository {
  getActivity(userId: string): Promise<UserActivityRecord>;
}
