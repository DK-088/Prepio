import { Router } from 'express';
import { analyticsActivityQuerySchema } from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  getAnalyticsActivity,
  getAnalyticsOverview,
  getAnalyticsPaths,
  getDashboardSummary,
} from './dashboard.service.js';

export const dashboardRouter = Router();

dashboardRouter.get('/dashboard/summary', requireAuth, async (req, res, next) => {
  try {
    const data = await getDashboardSummary(req.user!.id, req.user!.workspaceId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
});

dashboardRouter.get('/analytics/overview', requireAuth, async (req, res, next) => {
  try {
    const data = await getAnalyticsOverview(req.user!.id, req.user!.workspaceId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
});

dashboardRouter.get(
  '/analytics/activity',
  requireAuth,
  validate({ query: analyticsActivityQuerySchema }),
  async (req, res, next) => {
    try {
      const days = Number(req.query.days) || 7;
      const data = await getAnalyticsActivity(req.user!.id, req.user!.workspaceId, days);
      sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  },
);

dashboardRouter.get('/analytics/learning-paths', requireAuth, async (req, res, next) => {
  try {
    const data = await getAnalyticsPaths(req.user!.id, req.user!.workspaceId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
});
