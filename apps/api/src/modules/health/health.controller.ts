import type { RequestHandler } from 'express';
import type { HealthStatusDTO, ReadinessStatusDTO } from '@preppilot/shared-types';
import { getDatabaseState } from '../../config/db.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const SERVICE_NAME = 'preppilot-api';
const SERVICE_VERSION = '0.1.0';

export const getHealth: RequestHandler = (_req, res) => {
  const data: HealthStatusDTO = {
    status: 'ok',
    service: SERVICE_NAME,
    version: SERVICE_VERSION,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };

  sendSuccess(res, data);
};

export const getReadiness: RequestHandler = (_req, res) => {
  const dbState = getDatabaseState();
  const isReady = dbState === 'connected';

  const data: ReadinessStatusDTO = {
    status: isReady ? 'ready' : 'not_ready',
    service: SERVICE_NAME,
    database: dbState,
    timestamp: new Date().toISOString(),
  };

  sendSuccess(res, data, { statusCode: isReady ? 200 : 503 });
};
