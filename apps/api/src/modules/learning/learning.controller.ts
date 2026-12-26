import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  getPublishedLessonById,
  getPublishedPathBySlug,
  getPublishedPathModules,
  getPublishedTopicById,
  getPublishedTopicByPathAndSlug,
  listPublishedLessonsByTopic,
  listPublishedPaths,
  listPublishedTopicsByModule,
} from './learning.service.js';

export const listPathsHandler: RequestHandler = async (_req, res, next) => {
  try {
    const paths = await listPublishedPaths();
    sendSuccess(res, paths);
  } catch (error) {
    next(error);
  }
};

export const getPathBySlugHandler: RequestHandler = async (req, res, next) => {
  try {
    const path = await getPublishedPathBySlug(String(req.params.slug));
    sendSuccess(res, path);
  } catch (error) {
    next(error);
  }
};

export const getPathModulesHandler: RequestHandler = async (req, res, next) => {
  try {
    const modules = await getPublishedPathModules(String(req.params.slug));
    sendSuccess(res, modules);
  } catch (error) {
    next(error);
  }
};

export const getTopicByPathAndSlugHandler: RequestHandler = async (req, res, next) => {
  try {
    const data = await getPublishedTopicByPathAndSlug(
      String(req.params.pathSlug),
      String(req.params.topicSlug),
    );
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const listModuleTopicsHandler: RequestHandler = async (req, res, next) => {
  try {
    const topics = await listPublishedTopicsByModule(String(req.params.moduleId));
    sendSuccess(res, topics);
  } catch (error) {
    next(error);
  }
};

export const getTopicByIdHandler: RequestHandler = async (req, res, next) => {
  try {
    const topic = await getPublishedTopicById(String(req.params.topicId));
    sendSuccess(res, topic);
  } catch (error) {
    next(error);
  }
};

export const listTopicLessonsHandler: RequestHandler = async (req, res, next) => {
  try {
    const lessons = await listPublishedLessonsByTopic(String(req.params.topicId));
    sendSuccess(res, lessons);
  } catch (error) {
    next(error);
  }
};

export const getLessonByIdHandler: RequestHandler = async (req, res, next) => {
  try {
    const lesson = await getPublishedLessonById(String(req.params.lessonId));
    sendSuccess(res, lesson);
  } catch (error) {
    next(error);
  }
};
