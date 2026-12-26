import type { Response } from 'express';
import type { ApiErrorDetail, ApiSuccessResponse, ErrorCode } from '@preppilot/shared-types';

export function sendSuccess<TData, TMeta = Record<string, unknown>>(
  res: Response,
  data: TData,
  options?: {
    statusCode?: number;
    message?: string;
    meta?: TMeta;
  },
): void {
  const payload: ApiSuccessResponse<TData, TMeta> = {
    success: true,
    data,
    ...(options?.message ? { message: options.message } : {}),
    ...(options?.meta ? { meta: options.meta } : {}),
  };

  res.status(options?.statusCode ?? 200).json(payload);
}

export function sendError(
  res: Response,
  options: {
    statusCode: number;
    code: ErrorCode;
    message: string;
    details?: ApiErrorDetail[];
  },
): void {
  res.status(options.statusCode).json({
    success: false,
    error: {
      code: options.code,
      message: options.message,
      ...(options.details && options.details.length > 0 ? { details: options.details } : {}),
    },
  });
}
