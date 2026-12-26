import type {
  AnalyticsOverviewDTO,
  DailyActivityPoint,
  DashboardSummaryDTO,
  PathAnalyticsDTO,
} from '@preppilot/shared-types';
import { CalendarTaskModel } from '../calendar/calendarTask.model.js';
import { StudySessionModel } from '../calendar/studySession.model.js';
import { LearningEnrollmentModel } from '../learning/learningEnrollment.model.js';
import { LearningPathModel } from '../learning/learningPath.model.js';
import { LearningProgressModel } from '../learning/learningProgress.model.js';
import { TopicModel } from '../learning/topic.model.js';
import { ProblemModel } from '../problems/problem.model.js';
import { SubmissionModel } from '../problems/submission.model.js';
import { RevisionHistoryModel } from '../revision/revisionHistory.model.js';
import { listRevisionTasks } from '../revision/revision.service.js';
import { UserProfileModel } from '../users/userProfile.model.js';

function localDateKey(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function shortDayLabel(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' }).format(date);
  } catch {
    return date.toISOString().slice(5, 10);
  }
}

async function getTimezone(userId: string): Promise<string> {
  const profile = await UserProfileModel.findOne({ userId }).select('timezone').lean();
  return profile?.timezone || 'Asia/Kolkata';
}

function buildDailySeries(
  days: number,
  timeZone: string,
  sessions: Array<{ endedAt?: Date | null; durationMinutes?: number | null }>,
  completedTasks: Array<{ completedAt?: Date | null }>,
  acceptedSubs: Array<{ createdAt: Date }>,
): DailyActivityPoint[] {
  const now = new Date();
  const buckets = new Map<string, DailyActivityPoint>();
  const orderedKeys: string[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000);
    const key = localDateKey(d, timeZone);
    if (!buckets.has(key)) {
      orderedKeys.push(key);
      buckets.set(key, {
        date: key,
        label: days <= 7 ? shortDayLabel(d, timeZone) : key.slice(5),
        studyMinutes: 0,
        completedTasks: 0,
        acceptedSubmissions: 0,
      });
    }
  }

  for (const s of sessions) {
    if (!s.endedAt) continue;
    const bucket = buckets.get(localDateKey(s.endedAt, timeZone));
    if (bucket) bucket.studyMinutes += s.durationMinutes ?? 0;
  }

  for (const t of completedTasks) {
    if (!t.completedAt) continue;
    const bucket = buckets.get(localDateKey(t.completedAt, timeZone));
    if (bucket) bucket.completedTasks += 1;
  }

  for (const sub of acceptedSubs) {
    const bucket = buckets.get(localDateKey(sub.createdAt, timeZone));
    if (bucket) bucket.acceptedSubmissions += 1;
  }

  return orderedKeys.map((k) => buckets.get(k)!);
}

function computeStreak(activeDateKeys: Set<string>, timeZone: string): number {
  let streak = 0;
  const now = new Date();
  const todayKey = localDateKey(now, timeZone);
  const offset = activeDateKeys.has(todayKey) ? 0 : 1;

  for (let i = 0; i < 365; i++) {
    const key = localDateKey(new Date(now.getTime() - (offset + i) * 86_400_000), timeZone);
    if (activeDateKeys.has(key)) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export async function getDashboardSummary(
  userId: string,
  workspaceId: string,
): Promise<DashboardSummaryDTO> {
  const timeZone = await getTimezone(userId);
  const now = new Date();
  const todayKey = localDateKey(now, timeZone);
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  const monthAgo = new Date(now.getTime() - 60 * 86_400_000);

  const [
    activeLearningPaths,
    topicsCompleted,
    topicsInProgress,
    acceptedProblemIds,
    allPendingTasks,
    completedSessions,
    completedTasks,
    acceptedSubs,
    revisionsDueList,
    latestProgress,
  ] = await Promise.all([
    LearningEnrollmentModel.countDocuments({ userId, workspaceId, status: 'active' }),
    LearningProgressModel.countDocuments({ userId, workspaceId, status: 'completed' }),
    LearningProgressModel.countDocuments({ userId, workspaceId, status: 'in_progress' }),
    SubmissionModel.distinct('problemId', { userId, workspaceId, status: 'accepted' }),
    CalendarTaskModel.find({
      userId,
      workspaceId,
      status: { $in: ['pending', 'in_progress'] },
    })
      .sort({ scheduledStart: 1 })
      .lean(),
    StudySessionModel.find({
      userId,
      workspaceId,
      status: 'completed',
      endedAt: { $gte: monthAgo },
    })
      .select('endedAt durationMinutes')
      .lean(),
    CalendarTaskModel.find({
      userId,
      workspaceId,
      status: 'completed',
      completedAt: { $gte: monthAgo },
    })
      .select('completedAt')
      .lean(),
    SubmissionModel.find({
      userId,
      workspaceId,
      status: 'accepted',
      createdAt: { $gte: monthAgo },
    })
      .select('createdAt')
      .lean(),
    listRevisionTasks(userId, workspaceId, { bucket: 'due' }),
    LearningProgressModel.findOne({ userId, workspaceId })
      .sort({ lastStudiedAt: -1 })
      .lean(),
  ]);

  const todayTasks = allPendingTasks
    .filter((t) => localDateKey(t.scheduledStart, timeZone) === todayKey)
    .slice(0, 8);
  const overdueTasks = allPendingTasks.filter((t) => t.scheduledStart.getTime() < now.getTime()).length;

  const studyMinutesToday = completedSessions
    .filter((s) => s.endedAt && localDateKey(s.endedAt, timeZone) === todayKey)
    .reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0);

  const studyMinutesThisWeek = completedSessions
    .filter((s) => s.endedAt && s.endedAt.getTime() >= weekAgo.getTime())
    .reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0);

  // Qualifying activity days for streak
  const activeDayKeys = new Set<string>();
  const minutesPerDay = new Map<string, number>();
  for (const s of completedSessions) {
    if (!s.endedAt) continue;
    const k = localDateKey(s.endedAt, timeZone);
    minutesPerDay.set(k, (minutesPerDay.get(k) ?? 0) + (s.durationMinutes ?? 0));
  }
  for (const [k, mins] of minutesPerDay.entries()) {
    if (mins >= 15) activeDayKeys.add(k);
  }
  for (const t of completedTasks) {
    if (t.completedAt) activeDayKeys.add(localDateKey(t.completedAt, timeZone));
  }
  for (const sub of acceptedSubs) {
    activeDayKeys.add(localDateKey(sub.createdAt, timeZone));
  }

  let continueLearning: DashboardSummaryDTO['continueLearning'] = undefined;
  if (latestProgress) {
    const [p, t] = await Promise.all([
      LearningPathModel.findById(latestProgress.learningPathId).select('title slug').lean(),
      TopicModel.findById(latestProgress.topicId).select('title slug').lean(),
    ]);
    if (p && t) {
      continueLearning = {
        pathTitle: p.title,
        pathSlug: p.slug,
        topicTitle: t.title,
        topicSlug: t.slug,
        completionPercentage: latestProgress.completionPercentage,
      };
    }
  }

  return {
    activeLearningPaths,
    topicsCompleted,
    topicsInProgress,
    problemsSolved: acceptedProblemIds.length,
    pendingTasksToday: todayTasks.length,
    overdueTasks,
    revisionTasksDue: revisionsDueList.length,
    studyMinutesToday,
    studyMinutesThisWeek,
    currentStreak: computeStreak(activeDayKeys, timeZone),
    weeklyActivity: buildDailySeries(7, timeZone, completedSessions, completedTasks, acceptedSubs),
    todayTasks: todayTasks.map((t) => ({
      id: t._id.toString(),
      title: t.title,
      taskType: t.taskType,
      priority: t.priority,
      status: t.status,
      scheduledStart: t.scheduledStart.toISOString(),
      estimatedMinutes: t.estimatedMinutes,
    })),
    upcomingRevisions: revisionsDueList.slice(0, 4),
    continueLearning,
  };
}

export async function getAnalyticsActivity(
  userId: string,
  workspaceId: string,
  days: number,
): Promise<DailyActivityPoint[]> {
  const timeZone = await getTimezone(userId);
  const since = new Date(Date.now() - days * 86_400_000);

  const [sessions, tasks, subs] = await Promise.all([
    StudySessionModel.find({
      userId,
      workspaceId,
      status: 'completed',
      endedAt: { $gte: since },
    })
      .select('endedAt durationMinutes')
      .lean(),
    CalendarTaskModel.find({
      userId,
      workspaceId,
      status: 'completed',
      completedAt: { $gte: since },
    })
      .select('completedAt')
      .lean(),
    SubmissionModel.find({
      userId,
      workspaceId,
      status: 'accepted',
      createdAt: { $gte: since },
    })
      .select('createdAt')
      .lean(),
  ]);

  return buildDailySeries(days, timeZone, sessions, tasks, subs);
}

export async function getAnalyticsPaths(
  userId: string,
  workspaceId: string,
): Promise<PathAnalyticsDTO[]> {
  const paths = await LearningPathModel.find({ status: 'published' }).sort({ sequence: 1 }).lean();

  return Promise.all(
    paths.map(async (p) => {
      const [totalTopics, progressDocs] = await Promise.all([
        TopicModel.countDocuments({ learningPathId: p._id, status: 'published' }),
        LearningProgressModel.find({ userId, workspaceId, learningPathId: p._id })
          .select('status completionPercentage')
          .lean(),
      ]);

      const completedTopics = progressDocs.filter((d) => d.status === 'completed').length;
      const inProgressTopics = progressDocs.filter((d) => d.status === 'in_progress').length;
      const sum = progressDocs.reduce((acc, d) => acc + d.completionPercentage, 0);

      return {
        learningPathId: p._id.toString(),
        title: p.title,
        slug: p.slug,
        totalTopics,
        completedTopics,
        inProgressTopics,
        completionPercentage: totalTopics > 0 ? Math.round(sum / totalTopics) : 0,
      };
    }),
  );
}

export async function getAnalyticsOverview(
  userId: string,
  workspaceId: string,
): Promise<AnalyticsOverviewDTO> {
  const [summary, solvedIds, sessions, completedRevisions, paths] = await Promise.all([
    getDashboardSummary(userId, workspaceId),
    SubmissionModel.distinct('problemId', { userId, workspaceId, status: 'accepted' }),
    StudySessionModel.find({ userId, workspaceId, status: 'completed' })
      .select('durationMinutes')
      .lean(),
    RevisionHistoryModel.countDocuments({ userId, workspaceId }),
    getAnalyticsPaths(userId, workspaceId),
  ]);

  const solvedProblems =
    solvedIds.length > 0
      ? await ProblemModel.find({ _id: { $in: solvedIds } }).select('difficulty').lean()
      : [];

  const difficultyBreakdown = { easy: 0, medium: 0, hard: 0 };
  for (const p of solvedProblems) {
    difficultyBreakdown[p.difficulty] += 1;
  }

  return {
    problemsSolved: solvedIds.length,
    difficultyBreakdown,
    totalStudyMinutes: sessions.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0),
    currentStreak: summary.currentStreak,
    completedTopics: summary.topicsCompleted,
    completedRevisions,
    paths,
  };
}
