'use client';

/**
 * Giao diện làm bài và xem lại bài luyện tập phân trang (5 câu/trang):
 * gồm đồng hồ đếm ngược, bản đồ câu hỏi nhỏ, IDE Python có gợi ý kèm Chạy thử (Run & Debug),
 * và nút Nộp bài đặt ở cuối câu cuối cùng.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  App,
  Button,
  Card,
  Divider,
  Empty,
  Input,
  Skeleton,
  Space,
  Tag,
  Tooltip,
  Typography,
  theme,
} from 'antd';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  ListChecks,
  Play,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import type {
  ClassroomPracticeEssayGrade,
  ClassroomPracticeEssayRunResult,
  ClassroomPracticeGradeResult,
  ClassroomPracticeMcqResult,
  ClassroomPracticeSet,
  PracticeSubmissionReview,
  ProblemDetail,
} from '@starter/shared';
import { apiRequest } from '../../services/api';
import { CodeEditor } from '../../components/common/code-editor';
import { MarkdownView } from '../../components/common/markdown-view';
import { useColorMode } from '../../providers/app-providers';
import { useMascotActions } from '../../providers/mascot-provider';
import styles from './classroom-practice-tab.module.css';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const PAGE_SIZE = 5;

type RunnerQuestion =
  | {
      kind: 'mcq';
      id: string;
      promptMd: string;
      options: string[];
      points: number;
    }
  | {
      kind: 'essay';
      id: string;
      title: string;
      promptMd: string;
      starterCode: string;
      points: number;
      legacySlug?: string;
    };

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function buildRunnerQuestions(practiceSet: ClassroomPracticeSet): RunnerQuestion[] {
  if (practiceSet.questions.length > 0) {
    return practiceSet.questions.map((q) =>
      q.type === 'mcq'
        ? {
            kind: 'mcq',
            id: q.id,
            promptMd: q.promptMd,
            options: q.options,
            points: q.points,
          }
        : {
            kind: 'essay',
            id: q.id,
            title: q.title,
            promptMd: q.promptMd,
            starterCode: q.starterCode,
            points: q.points,
          },
    );
  }

  return practiceSet.problems.map((problem) => ({
    kind: 'essay',
    id: problem.id,
    title: problem.title,
    promptMd: '',
    starterCode: '',
    points: 10,
    legacySlug: problem.slug,
  }));
}

function readInitialDrafts(
  practiceSet: ClassroomPracticeSet,
  items: RunnerQuestion[],
  reviewSubmission?: PracticeSubmissionReview | null,
): Record<string, string> {
  if (reviewSubmission) {
    return { ...reviewSubmission.essayCodes };
  }
  if (typeof window === 'undefined') return {};
  const loaded: Record<string, string> = {};
  for (const item of items) {
    if (item.kind !== 'essay') continue;
    const saved = window.localStorage.getItem(`practice-draft:${practiceSet.id}:${item.id}`);
    if (saved !== null) loaded[item.id] = saved;
  }
  return loaded;
}

function toGradeFromReview(review: PracticeSubmissionReview): ClassroomPracticeGradeResult {
  return {
    score: review.score,
    maxScore: review.maxScore,
    correctCount: review.correctCount,
    totalMcq: review.totalMcq,
    essayPassedCount: review.essayPassedCount,
    essayTotal: review.essayTotal,
    submittedAt: review.submittedAt,
    results: review.results,
    essayResults: review.essayResults,
  };
}

/** Trình làm bài và xem lại bài luyện tập 5 câu/trang kèm bản đồ câu hỏi và Run & Debug. */
export function PracticeSessionRunner({
  classroomId,
  practiceSet,
  reviewSubmission = null,
  onExit,
}: {
  classroomId: string;
  practiceSet: ClassroomPracticeSet;
  reviewSubmission?: PracticeSubmissionReview | null | undefined;
  onExit: () => void;
}) {
  const { message } = App.useApp();
  const { token } = theme.useToken();
  const { mode } = useColorMode();
  const { celebrate } = useMascotActions();
  const queryClient = useQueryClient();

  const isReviewMode = Boolean(reviewSubmission);
  const items = useMemo(() => buildRunnerQuestions(practiceSet), [practiceSet]);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const [currentPage, setCurrentPage] = useState(0);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(() => items[0]?.id ?? null);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>(
    () => (reviewSubmission ? { ...reviewSubmission.mcqAnswers } : {}),
  );
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>(
    () => readInitialDrafts(practiceSet, items, reviewSubmission),
  );
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});
  const [essayRunResults, setEssayRunResults] = useState<Record<string, ClassroomPracticeEssayRunResult>>({});
  const [runningEssayId, setRunningEssayId] = useState<string | null>(null);
  const [deadlineMs, setDeadlineMs] = useState(() => Date.now() + practiceSet.durationMinutes * 60_000);
  const [remainingSeconds, setRemainingSeconds] = useState(practiceSet.durationMinutes * 60);
  const [gradeResult, setGradeResult] = useState<ClassroomPracticeGradeResult | null>(
    () => (reviewSubmission ? toGradeFromReview(reviewSubmission) : null),
  );
  const autoSubmittedRef = useRef(false);

  const safePage = Math.min(currentPage, totalPages - 1);
  const pageStart = safePage * PAGE_SIZE;
  const pageItems = items.slice(pageStart, pageStart + PAGE_SIZE);
  const isLastPage = safePage === totalPages - 1;

  const legacySlugs = useMemo(
    () =>
      pageItems
        .filter((item): item is Extract<RunnerQuestion, { kind: 'essay' }> => item.kind === 'essay' && Boolean(item.legacySlug))
        .map((item) => ({ id: item.id, slug: item.legacySlug! })),
    [pageItems],
  );

  const legacyQueries = useQueries({
    queries: legacySlugs.map((entry) => ({
      queryKey: ['practice-legacy-problem', entry.slug],
      queryFn: () => apiRequest<ProblemDetail>(`/problems/${encodeURIComponent(entry.slug)}`),
    })),
  });

  const legacyDetailMap = new Map<string, { loading: boolean; detail?: ProblemDetail }>();
  legacySlugs.forEach((entry, idx) => {
    const query = legacyQueries[idx];
    const detail = query?.data?.data;
    legacyDetailMap.set(entry.id, {
      loading: Boolean(query?.isLoading),
      ...(detail ? { detail } : {}),
    });
  });

  const runEssayMutation = useMutation({
    mutationFn: async (payload: { questionId: string; code: string; customInput: string }) => {
      setRunningEssayId(payload.questionId);
      return apiRequest<ClassroomPracticeEssayRunResult>(
        `/classrooms/${classroomId}/practice-sets/${practiceSet.id}/run-essay`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );
    },
    onSuccess: ({ data }) => {
      setEssayRunResults((prev) => ({ ...prev, [data.questionId]: data }));
      if (data.status === 'executed') {
        message.success(`Đã chạy thử xong (${data.durationMs}ms).`);
      } else {
        message.error(data.error ?? 'Mã Python gặp lỗi khi chạy thử.');
      }
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : 'Không chạy thử được bài tự luận.');
    },
    onSettled: () => {
      setRunningEssayId(null);
    },
  });

  const submitMutation = useMutation({
    mutationFn: (payload: { answers: Record<string, number>; essayCodes: Record<string, string> }) =>
      apiRequest<ClassroomPracticeGradeResult>(`/classrooms/${classroomId}/practice-sets/${practiceSet.id}/submit`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (response) => {
      const result = response.data;
      setGradeResult(result);
      void queryClient.invalidateQueries({ queryKey: ['classroom-practice-sets', classroomId] });
      const parts: string[] = [];
      if (result.totalMcq > 0) {
        parts.push(`trắc nghiệm ${result.correctCount}/${result.totalMcq} (${result.score}/${result.maxScore} điểm)`);
      }
      if (result.essayTotal > 0) {
        parts.push(`tự luận đạt/lưu ${result.essayPassedCount}/${result.essayTotal} câu`);
      }
      celebrate(`Đã nộp đề "${practiceSet.title}": ${parts.join(', ')}!`);
      message.success('Đã nộp bài và cập nhật trạng thái Đã làm.');
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : 'Không nộp được bài luyện tập.');
    },
  });

  function collectEssayCodes(): Record<string, string> {
    const collected: Record<string, string> = {};
    for (const item of items) {
      if (item.kind !== 'essay') continue;
      const saved = codeDrafts[item.id];
      const legacyStarter = legacyDetailMap.get(item.id)?.detail?.starterCode ?? item.starterCode;
      const value = saved ?? legacyStarter;
      if (value.trim()) {
        collected[item.id] = value;
      }
    }
    return collected;
  }

  const submitLatestRef = useRef<() => void>(() => {});
  useEffect(() => {
    submitLatestRef.current = () => {
      if (isReviewMode || gradeResult || submitMutation.isPending) return;
      submitMutation.mutate({ answers: mcqAnswers, essayCodes: collectEssayCodes() });
    };
  });

  useEffect(() => {
    if (isReviewMode || gradeResult) return;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
      setRemainingSeconds(left);
      if (left === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        submitLatestRef.current();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [deadlineMs, gradeResult, isReviewMode]);

  if (items.length === 0) {
    return (
      <Card>
        <Empty description="Đề luyện tập này chưa có câu hỏi nào." />
        <Space style={{ marginTop: 16 }}>
          <Button onClick={onExit}>Quay lại kho luyện đề</Button>
        </Space>
      </Card>
    );
  }

  const mcqResultMap = new Map<string, ClassroomPracticeMcqResult>(
    (gradeResult?.results ?? []).map((item) => [item.questionId, item]),
  );
  const essayGradeMap = new Map<string, ClassroomPracticeEssayGrade>(
    (gradeResult?.essayResults ?? []).map((item) => [item.questionId, item]),
  );

  function isQuestionAnswered(item: RunnerQuestion): boolean {
    if (item.kind === 'mcq') return typeof mcqAnswers[item.id] === 'number';
    const draft = codeDrafts[item.id];
    if (draft === undefined) return false;
    return draft.trim().length > 0 && draft.trim() !== item.starterCode.trim();
  }

  const answeredCount = items.filter((item) => isQuestionAnswered(item)).length;
  const mcqCount = items.filter((item) => item.kind === 'mcq').length;
  const essayCount = items.filter((item) => item.kind === 'essay').length;

  function updateEssayDraft(questionId: string, nextValue: string) {
    setCodeDrafts((prev) => ({ ...prev, [questionId]: nextValue }));
    if (!isReviewMode && typeof window !== 'undefined') {
      window.localStorage.setItem(`practice-draft:${practiceSet.id}:${questionId}`, nextValue);
    }
  }

  function jumpToQuestion(index: number) {
    const targetItem = items[index];
    if (!targetItem) return;
    const targetPage = Math.floor(index / PAGE_SIZE);
    setCurrentPage(targetPage);
    setActiveQuestionId(targetItem.id);
    window.setTimeout(() => {
      document.getElementById(`practice-question-${targetItem.id}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  }

  function changePage(nextPage: number) {
    const clamped = Math.max(0, Math.min(totalPages - 1, nextPage));
    setCurrentPage(clamped);
    const firstOnPage = items[clamped * PAGE_SIZE];
    if (firstOnPage) setActiveQuestionId(firstOnPage.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRetry() {
    autoSubmittedRef.current = false;
    setGradeResult(null);
    setMcqAnswers({});
    setEssayRunResults({});
    setDeadlineMs(Date.now() + practiceSet.durationMinutes * 60_000);
    setRemainingSeconds(practiceSet.durationMinutes * 60);
    setCurrentPage(0);
    setActiveQuestionId(items[0]?.id ?? null);
  }

  function handleSubmit() {
    submitMutation.mutate({
      answers: mcqAnswers,
      essayCodes: collectEssayCodes(),
    });
  }

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Card size="small">
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <div>
            <Space wrap>
              <Typography.Title level={4} style={{ margin: 0 }}>{practiceSet.title}</Typography.Title>
              <Tag color="blue">{items.length} câu</Tag>
              {mcqCount > 0 ? <Tag>{mcqCount} trắc nghiệm</Tag> : null}
              {essayCount > 0 ? <Tag color="purple">{essayCount} tự luận</Tag> : null}
              <Tag>{`Trang ${safePage + 1}/${totalPages}`}</Tag>
              {isReviewMode ? <Tag color="cyan">Chế độ xem lại bài làm</Tag> : null}
            </Space>
            {practiceSet.description ? (
              <Typography.Paragraph type="secondary" style={{ margin: '4px 0 0' }}>
                {practiceSet.description}
              </Typography.Paragraph>
            ) : null}
          </div>
          <Space wrap>
            {!isReviewMode ? (
              <Tag color={remainingSeconds <= 60 && !gradeResult ? 'error' : 'processing'} icon={<Clock size={14} />}>
                {formatCountdown(remainingSeconds)}
              </Tag>
            ) : null}
            <Tag>{`Đã làm ${answeredCount}/${items.length}`}</Tag>
            {!isReviewMode && gradeResult ? (
              <Button icon={<RotateCcw size={14} />} onClick={handleRetry}>
                Làm lại
              </Button>
            ) : null}
            <Button onClick={onExit}>Quay lại kho luyện đề</Button>
          </Space>
        </Space>
      </Card>

      {gradeResult ? (
        <Alert
          type="success"
          showIcon
          title={
            reviewSubmission
              ? `Bài đã nộp lần #${reviewSubmission.attemptNumber} lúc ${new Date(reviewSubmission.submittedAt).toLocaleString('vi-VN')}`
              : 'Đã nộp bài thành công — Trạng thái: Đã làm'
          }
          description={
            <Space orientation="vertical" size={4}>
              <span>
                {[
                  gradeResult.totalMcq > 0
                    ? `Trắc nghiệm: ${gradeResult.correctCount}/${gradeResult.totalMcq} câu đúng (${gradeResult.score}/${gradeResult.maxScore} điểm).`
                    : null,
                  gradeResult.essayTotal > 0
                    ? `Tự luận / Lập trình: ${gradeResult.essayPassedCount}/${gradeResult.essayTotal} câu đạt kiểm tra.`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' ')}
              </span>
              {reviewSubmission && reviewSubmission.teacherScore !== null ? (
                <Typography.Text strong>
                  {`Điểm giáo viên chấm: ${reviewSubmission.teacherScore} điểm${reviewSubmission.teacherFeedback ? ` — Nhận xét: ${reviewSubmission.teacherFeedback}` : ''}`}
                </Typography.Text>
              ) : reviewSubmission?.teacherFeedback ? (
                <Typography.Text strong>{`Nhận xét giáo viên: ${reviewSubmission.teacherFeedback}`}</Typography.Text>
              ) : null}
            </Space>
          }
        />
      ) : null}

      <div className={styles.runnerLayout}>
        <div className={styles.runnerMain}>
          {pageItems.map((currentItem, localIdx) => {
            const globalIndex = pageStart + localIdx;
            const isVeryLastQuestion = globalIndex === items.length - 1;
            const legacyState = currentItem.kind === 'essay' ? legacyDetailMap.get(currentItem.id) : undefined;
            const activeEssayStarter =
              currentItem.kind === 'essay'
                ? currentItem.legacySlug
                  ? (legacyState?.detail?.starterCode ?? '')
                  : currentItem.starterCode
                : '';
            const activeEssayPrompt =
              currentItem.kind === 'essay'
                ? currentItem.legacySlug
                  ? (legacyState?.detail?.contentMd ?? '')
                  : currentItem.promptMd
                : '';
            const activeEssayValue =
              currentItem.kind === 'essay' ? (codeDrafts[currentItem.id] ?? activeEssayStarter) : '';
            const activeMcqResult = currentItem.kind === 'mcq' ? mcqResultMap.get(currentItem.id) : undefined;
            const activeEssayGrade = currentItem.kind === 'essay' ? essayGradeMap.get(currentItem.id) : undefined;
            const activeEssayRun = currentItem.kind === 'essay' ? essayRunResults[currentItem.id] : undefined;

            return (
              <Card
                key={currentItem.id}
                id={`practice-question-${currentItem.id}`}
                size="small"
                {...(activeQuestionId === currentItem.id
                  ? { style: { borderColor: token.colorPrimaryBorder, boxShadow: `0 0 0 1px ${token.colorPrimaryBorder}` } }
                  : {})}
                title={
                  <Space wrap>
                    <Typography.Text strong>{`Câu ${globalIndex + 1} / ${items.length}`}</Typography.Text>
                    <Tag
                      color={currentItem.kind === 'mcq' ? 'blue' : 'purple'}
                      icon={currentItem.kind === 'mcq' ? <ListChecks size={13} /> : <Code2 size={13} />}
                    >
                      {currentItem.kind === 'mcq' ? 'Trắc nghiệm' : 'Tự luận / Lập trình'}
                    </Tag>
                    <Tag>{currentItem.points} điểm</Tag>
                    {currentItem.kind === 'essay' ? (
                      <Typography.Text strong>{currentItem.title}</Typography.Text>
                    ) : null}
                  </Space>
                }
              >
                {currentItem.kind === 'mcq' ? (
                  <Space orientation="vertical" size={14} style={{ width: '100%' }}>
                    <MarkdownView source={currentItem.promptMd} />

                    <Divider style={{ margin: '4px 0' }} />

                    <Space orientation="vertical" size={10} style={{ width: '100%' }}>
                      {currentItem.options.map((optionText, optIndex) => {
                        const isSelected = mcqAnswers[currentItem.id] === optIndex;
                        const isCorrectOption = activeMcqResult?.correctIndex === optIndex;
                        const isWrongSelected = Boolean(activeMcqResult && isSelected && !activeMcqResult.isCorrect);

                        let borderColor = token.colorBorder;
                        let backgroundColor = 'transparent';
                        if (activeMcqResult) {
                          if (isCorrectOption) {
                            borderColor = token.colorSuccess;
                            backgroundColor = token.colorSuccessBg;
                          } else if (isWrongSelected) {
                            borderColor = token.colorError;
                            backgroundColor = token.colorErrorBg;
                          }
                        } else if (isSelected) {
                          borderColor = token.colorPrimary;
                          backgroundColor = token.colorPrimaryBg;
                        }

                        return (
                          <button
                            key={`${currentItem.id}-choice-${optIndex}`}
                            type="button"
                            disabled={Boolean(gradeResult)}
                            className={styles.mcqOptionCard}
                            style={{ borderColor, backgroundColor }}
                            onClick={() => {
                              setActiveQuestionId(currentItem.id);
                              setMcqAnswers((prev) => ({
                                ...prev,
                                [currentItem.id]: optIndex,
                              }));
                            }}
                          >
                            <span
                              className={styles.mcqBadge}
                              style={{
                                color: isSelected || isCorrectOption ? token.colorPrimary : token.colorTextSecondary,
                              }}
                            >
                              {OPTION_LETTERS[optIndex] ?? optIndex + 1}
                            </span>
                            <span style={{ flex: 1, paddingTop: 2 }}>{optionText}</span>
                            {activeMcqResult && isCorrectOption ? (
                              <CheckCircle2 size={18} color={token.colorSuccess} />
                            ) : null}
                            {activeMcqResult && isWrongSelected ? (
                              <XCircle size={18} color={token.colorError} />
                            ) : null}
                          </button>
                        );
                      })}
                    </Space>

                    {activeMcqResult ? (
                      <Alert
                        type={activeMcqResult.isCorrect ? 'success' : 'error'}
                        showIcon
                        title={
                          activeMcqResult.isCorrect
                            ? `Chính xác (+${activeMcqResult.points} điểm)`
                            : `Chưa đúng — Đáp án đúng là ${OPTION_LETTERS[activeMcqResult.correctIndex] ?? activeMcqResult.correctIndex + 1}`
                        }
                        description={activeMcqResult.explanation || undefined}
                      />
                    ) : null}
                  </Space>
                ) : (
                  <Space orientation="vertical" size={14} style={{ width: '100%' }}>
                    <div>
                      {currentItem.legacySlug && legacyState?.loading ? (
                        <Skeleton active paragraph={{ rows: 4 }} />
                      ) : activeEssayPrompt.trim() ? (
                        <MarkdownView source={activeEssayPrompt} />
                      ) : (
                        <Typography.Text type="secondary">Không có nội dung đề bài bổ sung.</Typography.Text>
                      )}
                    </div>

                    <Card
                      size="small"
                      title="Trình soạn thảo Python (IDE hỗ trợ gợi ý code)"
                      extra={
                        <Space size={8} wrap>
                          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                            Gõ ký tự hoặc bấm Ctrl+Space để mở gợi ý
                          </Typography.Text>
                          <Button
                            size="small"
                            disabled={Boolean(gradeResult)}
                            onClick={() => updateEssayDraft(currentItem.id, activeEssayStarter)}
                          >
                            Khôi phục mẫu
                          </Button>
                        </Space>
                      }
                      styles={{ body: { padding: 0, overflow: 'hidden', borderRadius: 8 } }}
                    >
                      <CodeEditor
                        language="python"
                        height={340}
                        theme={mode === 'dark' ? 'vs-dark' : 'light'}
                        value={activeEssayValue}
                        options={{ readOnly: Boolean(gradeResult) }}
                        onChange={(next) => {
                          if (gradeResult) return;
                          setActiveQuestionId(currentItem.id);
                          updateEssayDraft(currentItem.id, next ?? '');
                        }}
                      />
                    </Card>

                    {!gradeResult ? (
                      <>
                        <Input.TextArea
                          rows={2}
                          value={customInputs[currentItem.id] ?? ''}
                          placeholder="Dữ liệu đầu vào stdin khi chạy thử (tùy chọn, dùng cho input())"
                          onChange={(event) =>
                            setCustomInputs((prev) => ({
                              ...prev,
                              [currentItem.id]: event.target.value,
                            }))
                          }
                        />
                        <Space wrap>
                          <Button
                            icon={<Play size={14} />}
                            loading={runningEssayId === currentItem.id}
                            disabled={!activeEssayValue.trim()}
                            onClick={() =>
                              runEssayMutation.mutate({
                                questionId: currentItem.id,
                                code: activeEssayValue,
                                customInput: customInputs[currentItem.id] ?? '',
                              })
                            }
                          >
                            Chạy thử (Run &amp; Debug)
                          </Button>
                        </Space>
                      </>
                    ) : null}

                    {activeEssayRun ? (
                      <Alert
                        type={activeEssayRun.status === 'executed' ? 'success' : 'error'}
                        showIcon
                        title={
                          activeEssayRun.status === 'executed'
                            ? `Đã chạy thử xong (${activeEssayRun.durationMs}ms)`
                            : `Lỗi chạy thử (${activeEssayRun.durationMs}ms)`
                        }
                        description={
                          <Space orientation="vertical" size={6} style={{ width: '100%' }}>
                            {activeEssayRun.error ? (
                              <Typography.Text type="danger">{activeEssayRun.error}</Typography.Text>
                            ) : null}
                            <pre className={styles.sampleOutput}>
                              {activeEssayRun.stdout.trim()
                                ? activeEssayRun.stdout
                                : '(Không có dữ liệu print ra màn hình)'}
                            </pre>
                          </Space>
                        }
                      />
                    ) : null}

                    {activeEssayGrade ? (
                      <Alert
                        type={
                          activeEssayGrade.status === 'passed' || activeEssayGrade.status === 'submitted'
                            ? 'success'
                            : 'warning'
                        }
                        showIcon
                        title={`Kết quả nộp bài câu ${globalIndex + 1}: ${activeEssayGrade.message}`}
                      />
                    ) : null}
                  </Space>
                )}

                {isVeryLastQuestion ? (
                  <>
                    <Divider style={{ margin: '16px 0' }} />
                    <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
                      <Typography.Text type="secondary">
                        {isReviewMode
                          ? 'Đang xem lại bài làm đã nộp.'
                          : gradeResult
                            ? 'Bạn đã nộp đề luyện tập này.'
                            : `Bạn đã điền ${answeredCount}/${items.length} câu. Kiểm tra lại trước khi nộp bài.`}
                      </Typography.Text>
                      {isReviewMode ? (
                        <Button type="primary" onClick={onExit}>
                          Đóng chế độ xem lại
                        </Button>
                      ) : gradeResult ? (
                        <Button icon={<RotateCcw size={14} />} onClick={handleRetry}>
                          Làm lại đề này
                        </Button>
                      ) : (
                        <Button
                          type="primary"
                          size="large"
                          icon={<Send size={16} />}
                          loading={submitMutation.isPending}
                          onClick={handleSubmit}
                        >
                          Nộp bài
                        </Button>
                      )}
                    </Space>
                  </>
                ) : null}
              </Card>
            );
          })}

          {totalPages > 1 ? (
            <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
              <Button
                icon={<ChevronLeft size={15} />}
                disabled={safePage === 0}
                onClick={() => changePage(safePage - 1)}
              >
                Trang trước
              </Button>
              <Typography.Text type="secondary">
                {`Trang ${safePage + 1} / ${totalPages} (Câu ${pageStart + 1}–${pageStart + pageItems.length})`}
              </Typography.Text>
              <Button
                type={!isLastPage ? 'primary' : 'default'}
                icon={<ChevronRight size={15} />}
                iconPlacement="end"
                disabled={isLastPage}
                onClick={() => changePage(safePage + 1)}
              >
                Trang tiếp theo
              </Button>
            </Space>
          ) : null}
        </div>

        <Card
          size="small"
          className={styles.runnerSidebar ?? ''}
          title={`Bản đồ câu hỏi (${items.length} câu)`}
        >
          <Space orientation="vertical" size={12} style={{ width: '100%' }}>
            <div className={styles.mapGrid}>
              {items.map((item, idx) => {
                const inCurrentPage = idx >= pageStart && idx < pageStart + PAGE_SIZE;
                const isActive = item.id === activeQuestionId;
                const answered = isQuestionAnswered(item);
                const itemMcqResult = item.kind === 'mcq' ? mcqResultMap.get(item.id) : undefined;
                const itemEssayGrade = item.kind === 'essay' ? essayGradeMap.get(item.id) : undefined;

                let borderColor = token.colorBorder;
                let backgroundColor = 'transparent';
                let color = token.colorText;

                if (itemMcqResult) {
                  borderColor = itemMcqResult.isCorrect ? token.colorSuccess : token.colorError;
                  backgroundColor = itemMcqResult.isCorrect ? token.colorSuccessBg : token.colorErrorBg;
                  color = itemMcqResult.isCorrect ? token.colorSuccess : token.colorError;
                } else if (itemEssayGrade) {
                  const ok = itemEssayGrade.status === 'passed' || itemEssayGrade.status === 'submitted';
                  borderColor = ok ? token.colorSuccess : token.colorWarning;
                  backgroundColor = ok ? token.colorSuccessBg : token.colorWarningBg;
                  color = ok ? token.colorSuccess : token.colorWarning;
                } else if (answered) {
                  borderColor = token.colorPrimary;
                  backgroundColor = token.colorPrimaryBg;
                  color = token.colorPrimary;
                }

                if (isActive) {
                  borderColor = token.colorPrimary;
                }

                const tooltipLabel =
                  item.kind === 'mcq'
                    ? `Câu ${idx + 1} (Trang ${Math.floor(idx / PAGE_SIZE) + 1}) · Trắc nghiệm (${item.points} điểm)`
                    : `Câu ${idx + 1} (Trang ${Math.floor(idx / PAGE_SIZE) + 1}) · Tự luận: ${item.title}`;

                return (
                  <Tooltip key={item.id} title={tooltipLabel}>
                    <button
                      type="button"
                      className={styles.mapCell}
                      style={{
                        borderColor,
                        backgroundColor,
                        color,
                        borderWidth: inCurrentPage ? 2 : 1,
                        boxShadow: isActive ? `0 0 0 2px ${token.colorPrimaryBorder}` : undefined,
                      }}
                      onClick={() => jumpToQuestion(idx)}
                    >
                      <span>{idx + 1}</span>
                      <span className={styles.mapCellType}>{item.kind === 'mcq' ? 'TN' : 'TL'}</span>
                    </button>
                  </Tooltip>
                );
              })}
            </div>

            <Divider style={{ margin: '4px 0' }} />

            <Space orientation="vertical" size={4} style={{ width: '100%', fontSize: 12 }}>
              <Typography.Text type="secondary">
                {`• Đã hoàn thành: ${answeredCount}/${items.length} câu`}
              </Typography.Text>
              <Typography.Text type="secondary">
                {`• Hiển thị 5 câu/trang (Trang ${safePage + 1}/${totalPages})`}
              </Typography.Text>
              <Typography.Text type="secondary">
                • Bấm số câu để nhảy tới trang &amp; câu tương ứng
              </Typography.Text>
            </Space>

            {!isLastPage ? (
              <Button block onClick={() => jumpToQuestion(items.length - 1)}>
                Đến câu cuối để nộp bài
              </Button>
            ) : null}
          </Space>
        </Card>
      </div>
    </Space>
  );
}
