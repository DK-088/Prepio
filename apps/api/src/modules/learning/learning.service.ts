import type {
  LearningPathDTO,
  LessonContentBlock,
  LessonDTO,
  ModuleWithTopicsDTO,
  TopicDetailDTO,
  TopicPageDTO,
  TopicSummaryDTO,
} from '@preppilot/shared-types';
import { AppError } from '../../utils/AppError.js';
import { LearningPathModel, type LearningPathDoc } from './learningPath.model.js';
import { LessonModel, type LessonDoc } from './lesson.model.js';
import { ModuleModel, type ModuleDoc } from './module.model.js';
import { TopicModel, type TopicDoc } from './topic.model.js';

function mapPath(doc: LearningPathDoc, counts?: { moduleCount: number; topicCount: number }): LearningPathDTO {
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    description: doc.description,
    icon: doc.icon ?? undefined,
    category: doc.category,
    level: doc.level,
    defaultLanguage: doc.defaultLanguage ?? undefined,
    estimatedHours: doc.estimatedHours ?? undefined,
    sequence: doc.sequence,
    status: doc.status,
    ...(counts ?? {}),
  };
}

function mapTopicSummary(doc: TopicDoc): TopicSummaryDTO {
  return {
    id: doc._id.toString(),
    moduleId: doc.moduleId.toString(),
    learningPathId: doc.learningPathId.toString(),
    title: doc.title,
    slug: doc.slug,
    summary: doc.summary ?? undefined,
    difficulty: doc.difficulty,
    sequence: doc.sequence,
    estimatedMinutes: doc.estimatedMinutes ?? undefined,
    status: doc.status,
  };
}

function mapTopicDetail(doc: TopicDoc): TopicDetailDTO {
  return {
    ...mapTopicSummary(doc),
    prerequisiteTopicIds: doc.prerequisiteTopicIds.map((id) => id.toString()),
    learningObjectives: [...doc.learningObjectives],
  };
}

function mapLesson(doc: LessonDoc): LessonDTO {
  return {
    id: doc._id.toString(),
    topicId: doc.topicId.toString(),
    title: doc.title,
    slug: doc.slug,
    sequence: doc.sequence,
    lessonType: doc.lessonType,
    contentBlocks: doc.contentBlocks as unknown as LessonContentBlock[],
    status: doc.status,
  };
}

export async function listPublishedPaths(): Promise<LearningPathDTO[]> {
  const [paths, moduleCounts, topicCounts] = await Promise.all([
    LearningPathModel.find({ status: 'published' }).sort({ sequence: 1 }).lean(),
    ModuleModel.aggregate<{ _id: string; count: number }>([
      { $match: { status: 'published' } },
      { $group: { _id: '$learningPathId', count: { $sum: 1 } } },
    ]),
    TopicModel.aggregate<{ _id: string; count: number }>([
      { $match: { status: 'published' } },
      { $group: { _id: '$learningPathId', count: { $sum: 1 } } },
    ]),
  ]);

  const moduleMap = new Map(moduleCounts.map((m) => [String(m._id), m.count]));
  const topicMap = new Map(topicCounts.map((t) => [String(t._id), t.count]));

  return paths.map((doc) =>
    mapPath(doc as LearningPathDoc, {
      moduleCount: moduleMap.get(doc._id.toString()) ?? 0,
      topicCount: topicMap.get(doc._id.toString()) ?? 0,
    }),
  );
}

export async function getPublishedPathBySlug(slug: string): Promise<LearningPathDTO> {
  const doc = await LearningPathModel.findOne({ slug, status: 'published' }).lean();
  if (!doc) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Learning path '${slug}' not found`,
    });
  }

  const [moduleCount, topicCount] = await Promise.all([
    ModuleModel.countDocuments({ learningPathId: doc._id, status: 'published' }),
    TopicModel.countDocuments({ learningPathId: doc._id, status: 'published' }),
  ]);

  return mapPath(doc as LearningPathDoc, { moduleCount, topicCount });
}

export async function getPublishedPathModules(slug: string): Promise<ModuleWithTopicsDTO[]> {
  const path = await LearningPathModel.findOne({ slug, status: 'published' }).select('_id').lean();
  if (!path) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Learning path '${slug}' not found`,
    });
  }

  const [modules, topics] = await Promise.all([
    ModuleModel.find({ learningPathId: path._id, status: 'published' })
      .sort({ sequence: 1 })
      .lean(),
    TopicModel.find({ learningPathId: path._id, status: 'published' })
      .sort({ sequence: 1 })
      .lean(),
  ]);

  const topicsByModule = new Map<string, TopicSummaryDTO[]>();
  for (const topic of topics) {
    const key = topic.moduleId.toString();
    const list = topicsByModule.get(key) ?? [];
    list.push(mapTopicSummary(topic as TopicDoc));
    topicsByModule.set(key, list);
  }

  return modules.map((mod) => {
    const m = mod as ModuleDoc;
    return {
      id: m._id.toString(),
      learningPathId: m.learningPathId.toString(),
      title: m.title,
      slug: m.slug,
      description: m.description ?? undefined,
      sequence: m.sequence,
      status: m.status,
      topics: topicsByModule.get(m._id.toString()) ?? [],
    };
  });
}

export async function getPublishedTopicByPathAndSlug(
  pathSlug: string,
  topicSlug: string,
): Promise<TopicPageDTO> {
  const path = await LearningPathModel.findOne({ slug: pathSlug, status: 'published' })
    .select('_id title slug')
    .lean();
  if (!path) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Learning path '${pathSlug}' not found`,
    });
  }

  const topic = await TopicModel.findOne({
    learningPathId: path._id,
    slug: topicSlug,
    status: 'published',
  }).lean();
  if (!topic) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Topic '${topicSlug}' not found`,
    });
  }

  const [mod, lessons] = await Promise.all([
    ModuleModel.findOne({ _id: topic.moduleId, status: 'published' })
      .select('_id title slug sequence')
      .lean(),
    LessonModel.find({ topicId: topic._id, status: 'published' }).sort({ sequence: 1 }).lean(),
  ]);

  if (!mod) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Topic '${topicSlug}' is not available`,
    });
  }

  return {
    path: {
      id: path._id.toString(),
      title: path.title,
      slug: path.slug,
    },
    module: {
      id: mod._id.toString(),
      title: mod.title,
      slug: mod.slug,
      sequence: mod.sequence,
    },
    topic: mapTopicDetail(topic as TopicDoc),
    lessons: lessons.map((doc) => mapLesson(doc as LessonDoc)),
  };
}

export async function listPublishedTopicsByModule(moduleId: string): Promise<TopicSummaryDTO[]> {
  const mod = await ModuleModel.findOne({ _id: moduleId, status: 'published' })
    .select('_id')
    .lean();
  if (!mod) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Module not found',
    });
  }

  const topics = await TopicModel.find({ moduleId: mod._id, status: 'published' })
    .sort({ sequence: 1 })
    .lean();
  return topics.map((doc) => mapTopicSummary(doc as TopicDoc));
}

export async function getPublishedTopicById(topicId: string): Promise<TopicDetailDTO> {
  const topic = await TopicModel.findOne({ _id: topicId, status: 'published' }).lean();
  if (!topic) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Topic not found',
    });
  }
  return mapTopicDetail(topic as TopicDoc);
}

export async function listPublishedLessonsByTopic(topicId: string): Promise<LessonDTO[]> {
  const topic = await TopicModel.findOne({ _id: topicId, status: 'published' })
    .select('_id')
    .lean();
  if (!topic) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Topic not found',
    });
  }

  const lessons = await LessonModel.find({ topicId: topic._id, status: 'published' })
    .sort({ sequence: 1 })
    .lean();
  return lessons.map((doc) => mapLesson(doc as LessonDoc));
}

export async function getPublishedLessonById(lessonId: string): Promise<LessonDTO> {
  const lesson = await LessonModel.findOne({ _id: lessonId, status: 'published' }).lean();
  if (!lesson) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Lesson not found',
    });
  }
  return mapLesson(lesson as LessonDoc);
}
