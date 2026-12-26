export type PublicationStatus = 'draft' | 'published' | 'archived';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';
export type PathLevel = DifficultyLevel | 'all';
export type LessonType = 'concept' | 'example' | 'exercise' | 'summary';

export type LessonContentBlock =
  | { type: 'heading'; data: { level: 2 | 3 | 4; text: string } }
  | { type: 'paragraph'; data: { text: string } }
  | { type: 'bullet_list'; data: { items: string[] } }
  | { type: 'numbered_list'; data: { items: string[] } }
  | { type: 'code'; data: { language: string; title?: string; code: string } }
  | { type: 'image'; data: { url: string; alt: string; caption?: string } }
  | { type: 'diagram'; data: { title?: string; content: string; caption?: string } }
  | {
      type: 'callout';
      data: { variant: 'info' | 'tip' | 'warning'; title?: string; text: string };
    }
  | { type: 'table'; data: { headers: string[]; rows: string[][] } }
  | {
      type: 'example';
      data: { title: string; input: string; output: string; explanation?: string };
    }
  | {
      type: 'complexity';
      data: { time: string; space: string; note?: string };
    }
  | {
      type: 'external_resource';
      data: { title: string; url: string; description?: string };
    };

export interface LearningPathDTO {
  id: string;
  title: string;
  slug: string;
  description: string;
  icon?: string;
  category: string;
  level: PathLevel;
  defaultLanguage?: string;
  estimatedHours?: number;
  sequence: number;
  status: PublicationStatus;
  moduleCount?: number;
  topicCount?: number;
}

export interface TopicSummaryDTO {
  id: string;
  moduleId: string;
  learningPathId: string;
  title: string;
  slug: string;
  summary?: string;
  difficulty: DifficultyLevel;
  sequence: number;
  estimatedMinutes?: number;
  status: PublicationStatus;
}

export interface ModuleWithTopicsDTO {
  id: string;
  learningPathId: string;
  title: string;
  slug: string;
  description?: string;
  sequence: number;
  status: PublicationStatus;
  topics: TopicSummaryDTO[];
}

export interface LessonDTO {
  id: string;
  topicId: string;
  title: string;
  slug: string;
  sequence: number;
  lessonType: LessonType;
  contentBlocks: LessonContentBlock[];
  status: PublicationStatus;
}

export interface TopicDetailDTO extends TopicSummaryDTO {
  prerequisiteTopicIds: string[];
  learningObjectives: string[];
}

export interface TopicPageDTO {
  path: Pick<LearningPathDTO, 'id' | 'title' | 'slug'>;
  module: { id: string; title: string; slug: string; sequence: number };
  topic: TopicDetailDTO;
  lessons: LessonDTO[];
}
