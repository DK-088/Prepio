import { Router } from 'express';
import type { GlobalSearchResultDTO } from '@preppilot/shared-types';
import { globalSearchQuerySchema } from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { LearningPathModel } from '../learning/learningPath.model.js';
import { TopicModel } from '../learning/topic.model.js';
import { NoteModel } from '../notes/note.model.js';
import { ProblemModel } from '../problems/problem.model.js';

export const searchRouter = Router();

searchRouter.get(
  '/search',
  requireAuth,
  validate({ query: globalSearchQuerySchema }),
  async (req, res, next) => {
    try {
      const q = String(req.query.q);
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = { $regex: escaped, $options: 'i' };

      const [paths, topics, problems, notes] = await Promise.all([
        LearningPathModel.find({ status: 'published', title: regex })
          .select('title slug')
          .limit(5)
          .lean(),
        TopicModel.find({ status: 'published', title: regex })
          .select('title slug learningPathId')
          .limit(5)
          .lean(),
        ProblemModel.find({ status: 'published', title: regex })
          .select('title slug difficulty')
          .limit(5)
          .lean(),
        NoteModel.find({
          userId: req.user!.id,
          workspaceId: req.user!.workspaceId,
          $or: [{ title: regex }, { plainText: regex }],
        })
          .select('title')
          .limit(5)
          .lean(),
      ]);

      const pathIds = topics.map((t) => t.learningPathId);
      const pathRows =
        pathIds.length > 0
          ? await LearningPathModel.find({ _id: { $in: pathIds } }).select('slug').lean()
          : [];
      const pathSlugMap = new Map(pathRows.map((p) => [p._id.toString(), p.slug]));

      const result: GlobalSearchResultDTO = {
        paths: paths.map((p) => ({ id: p._id.toString(), title: p.title, slug: p.slug })),
        topics: topics.map((t) => ({
          id: t._id.toString(),
          title: t.title,
          slug: t.slug,
          pathSlug: pathSlugMap.get(t.learningPathId.toString()) ?? 'dsa',
        })),
        problems: problems.map((p) => ({
          id: p._id.toString(),
          title: p.title,
          slug: p.slug,
          difficulty: p.difficulty,
        })),
        notes: notes.map((n) => ({ id: n._id.toString(), title: n.title })),
      };

      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  },
);
