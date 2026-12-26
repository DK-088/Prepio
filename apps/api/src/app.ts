import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { AppEnv } from './config/env.js';
import { logger } from './config/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { calendarRouter } from './modules/calendar/calendar.routes.js';
import { dashboardRouter } from './modules/dashboard/dashboard.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import { ideRouter } from './modules/ide/ide.routes.js';
import { interviewsRouter } from './modules/interviews/interviews.routes.js';
import { learningRouter } from './modules/learning/learning.routes.js';
import { notesRouter } from './modules/notes/notes.routes.js';
import { problemsRouter } from './modules/problems/problems.routes.js';
import { revisionRouter } from './modules/revision/revision.routes.js';
import { searchRouter } from './modules/search/search.routes.js';
import { usersRouter } from './modules/users/users.routes.js';

export function createApp(env: AppEnv) {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestIdMiddleware);

  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.requestId,
      customLogLevel: (_req, res, err) => {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
      },
    }),
  );

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/v1/health', healthRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', usersRouter);
  app.use('/api/v1', learningRouter);
  app.use('/api/v1', notesRouter);
  app.use('/api/v1', ideRouter);
  app.use('/api/v1', problemsRouter);
  app.use('/api/v1', calendarRouter);
  app.use('/api/v1', revisionRouter);
  app.use('/api/v1', dashboardRouter);
  app.use('/api/v1', searchRouter);
  app.use('/api/v1', interviewsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
