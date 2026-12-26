import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  seedInterviewQuestionSchema,
  seedLearningPathSchema,
  seedLessonSchema,
  seedModuleSchema,
  seedProblemSchema,
  seedTopicSchema,
  z,
} from '@preppilot/validation';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { getEnv } from '../config/env.js';
import { logger } from '../config/logger.js';
import { InterviewQuestionModel } from '../modules/interviews/interviewQuestion.model.js';
import { LearningPathModel } from '../modules/learning/learningPath.model.js';
import { LessonModel } from '../modules/learning/lesson.model.js';
import { ModuleModel } from '../modules/learning/module.model.js';
import { TopicModel } from '../modules/learning/topic.model.js';
import { HiddenTestCaseSetModel } from '../modules/problems/hiddenTestCaseSet.model.js';
import { ProblemModel } from '../modules/problems/problem.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_CONTENT_DIR = path.resolve(__dirname, '../../../../content');

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function readJson<T>(filePath: string, schema: z.ZodType<T>): Promise<T> {
  const raw = await readFile(filePath, 'utf-8');
  const parsed = JSON.parse(raw) as unknown;
  return schema.parse(parsed);
}

export interface SeedSummary {
  pathsUpserted: number;
  modulesUpserted: number;
  topicsUpserted: number;
  lessonsUpserted: number;
  problemsUpserted: number;
  interviewQuestionsUpserted: number;
}

export async function seedLearningContent(
  contentDir = DEFAULT_CONTENT_DIR,
): Promise<SeedSummary> {
  // 1. Seed Learning Paths
  const paths = await readJson(
    path.join(contentDir, 'learning-paths.json'),
    z.array(seedLearningPathSchema),
  );

  const pathIdBySlug = new Map<string, string>();
  for (const p of paths) {
    const doc = await LearningPathModel.findOneAndUpdate(
      { slug: p.slug },
      { $set: p },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    pathIdBySlug.set(p.slug, doc._id.toString());
  }

  // Discover all track subdirectories under content/ (e.g., dsa, javascript, react, ...)
  const entries = await readdir(contentDir, { withFileTypes: true });
  const trackDirs = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const moduleIdByKey = new Map<string, string>();
  const topicIdByKey = new Map<string, string>();
  let modulesUpserted = 0;
  let topicsUpserted = 0;
  let lessonsUpserted = 0;
  let problemsUpserted = 0;
  let interviewQuestionsUpserted = 0;

  for (const trackName of trackDirs) {
    const trackDir = path.join(contentDir, trackName);

    // 2. Seed Modules (if present)
    const modulesFile = path.join(trackDir, 'modules.json');
    if (await fileExists(modulesFile)) {
      const modules = await readJson(modulesFile, z.array(seedModuleSchema));
      for (const m of modules) {
        const learningPathId = pathIdBySlug.get(m.learningPathSlug);
        if (!learningPathId) {
          throw new Error(
            `Unknown learningPathSlug '${m.learningPathSlug}' in module '${m.slug}' (${trackName})`,
          );
        }
        const { learningPathSlug: _unused, ...fields } = m;
        const doc = await ModuleModel.findOneAndUpdate(
          { learningPathId, slug: m.slug },
          { $set: { ...fields, learningPathId } },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
        moduleIdByKey.set(`${m.learningPathSlug}:${m.slug}`, doc._id.toString());
        modulesUpserted += 1;
      }
    }

    // 3. Seed Topics (two-pass for prerequisiteTopicIds)
    const topicsFile = path.join(trackDir, 'topics.json');
    if (await fileExists(topicsFile)) {
      const topics = await readJson(topicsFile, z.array(seedTopicSchema));
      for (const t of topics) {
        const learningPathId = pathIdBySlug.get(t.learningPathSlug);
        const moduleId = moduleIdByKey.get(`${t.learningPathSlug}:${t.moduleSlug}`);
        if (!learningPathId || !moduleId) {
          throw new Error(`Unknown parent for topic '${t.slug}' (${trackName})`);
        }
        const doc = await TopicModel.findOneAndUpdate(
          { learningPathId, slug: t.slug },
          {
            $set: {
              learningPathId,
              moduleId,
              title: t.title,
              slug: t.slug,
              summary: t.summary,
              difficulty: t.difficulty,
              sequence: t.sequence,
              estimatedMinutes: t.estimatedMinutes,
              learningObjectives: t.learningObjectives,
              status: t.status,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
        topicIdByKey.set(`${t.learningPathSlug}:${t.slug}`, doc._id.toString());
        topicsUpserted += 1;
      }

      // Second pass: resolve prerequisite topic references
      for (const t of topics) {
        const topicId = topicIdByKey.get(`${t.learningPathSlug}:${t.slug}`);
        if (!topicId) continue;
        const prerequisiteTopicIds = (t.prerequisiteTopicSlugs ?? [])
          .map((slug) => topicIdByKey.get(`${t.learningPathSlug}:${slug}`))
          .filter((id): id is string => Boolean(id));
        await TopicModel.updateOne({ _id: topicId }, { $set: { prerequisiteTopicIds } });
      }
    }

    // 4. Seed Lessons (if present)
    const lessonsDir = path.join(trackDir, 'lessons');
    if (await fileExists(lessonsDir)) {
      const lessonFiles = (await readdir(lessonsDir)).filter((f) => f.endsWith('.json')).sort();
      for (const file of lessonFiles) {
        const lesson = await readJson(path.join(lessonsDir, file), seedLessonSchema);
        const topicId = topicIdByKey.get(`${lesson.learningPathSlug}:${lesson.topicSlug}`);
        if (!topicId) {
          throw new Error(
            `Unknown topic '${lesson.topicSlug}' in lesson '${lesson.slug}' (${trackName}/${file})`,
          );
        }
        await LessonModel.findOneAndUpdate(
          { topicId, slug: lesson.slug },
          {
            $set: {
              topicId,
              title: lesson.title,
              slug: lesson.slug,
              sequence: lesson.sequence,
              lessonType: lesson.lessonType,
              contentBlocks: lesson.contentBlocks,
              status: lesson.status,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
        lessonsUpserted += 1;
      }
    }

    // 5. Seed Problems + Protected Hidden Test Case Sets (if present)
    const problemsFile = path.join(trackDir, 'problems.json');
    if (await fileExists(problemsFile)) {
      const problems = await readJson(problemsFile, z.array(seedProblemSchema));
      for (const p of problems) {
        const learningPathId = pathIdBySlug.get(p.learningPathSlug);
        const topicId = topicIdByKey.get(`${p.learningPathSlug}:${p.topicSlug}`);
        if (!learningPathId || !topicId) {
          throw new Error(`Unknown parent for problem '${p.slug}' (${trackName})`);
        }

        const problemDoc = await ProblemModel.findOneAndUpdate(
          { slug: p.slug },
          {
            $set: {
              learningPathId,
              topicId,
              title: p.title,
              slug: p.slug,
              statement: p.statement,
              difficulty: p.difficulty,
              supportedLanguages: p.supportedLanguages,
              constraints: p.constraints,
              examples: p.examples,
              hints: p.hints,
              starterCode: p.starterCode,
              editorial: p.editorial,
              status: p.status,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );

        const testSet = await HiddenTestCaseSetModel.findOneAndUpdate(
          { problemId: problemDoc._id, language: 'javascript' },
          {
            $set: {
              problemId: problemDoc._id,
              language: 'javascript',
              testCases: p.testCases,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );

        await ProblemModel.updateOne(
          { _id: problemDoc._id },
          { $set: { hiddenTestCaseSetId: testSet._id } },
        );
        problemsUpserted += 1;
      }
    }

    // 6. Seed Interview Questions (if present)
    const questionsFile = path.join(trackDir, 'interview-questions.json');
    if (await fileExists(questionsFile)) {
      const questions = await readJson(questionsFile, z.array(seedInterviewQuestionSchema));
      for (const q of questions) {
        const learningPathId = q.learningPathSlug
          ? pathIdBySlug.get(q.learningPathSlug)
          : undefined;
        const topicId =
          q.learningPathSlug && q.topicSlug
            ? topicIdByKey.get(`${q.learningPathSlug}:${q.topicSlug}`)
            : undefined;

        await InterviewQuestionModel.findOneAndUpdate(
          { question: q.question },
          {
            $set: {
              learningPathId,
              topicId,
              question: q.question,
              questionType: q.questionType,
              difficulty: q.difficulty,
              answer: q.answer,
              explanation: q.explanation,
              options: q.options,
              correctOption: q.correctOption,
              status: q.status,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
        interviewQuestionsUpserted += 1;
      }
    }
  }

  return {
    pathsUpserted: paths.length,
    modulesUpserted,
    topicsUpserted,
    lessonsUpserted,
    problemsUpserted,
    interviewQuestionsUpserted,
  };
}

async function runCli() {
  const env = getEnv();
  await connectDatabase(env.MONGODB_URI);
  try {
    const summary = await seedLearningContent();
    logger.info(summary, 'Learning content seed completed idempotently');
  } finally {
    await disconnectDatabase();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli().catch((error: unknown) => {
    logger.fatal({ err: error }, 'Seed failed');
    process.exit(1);
  });
}
