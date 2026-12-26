export type TipTapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
  text?: string;
  [key: string]: unknown;
};

export interface TipTapDoc {
  type: 'doc';
  content?: TipTapNode[];
  [key: string]: unknown;
}

export interface NotebookDTO {
  id: string;
  title: string;
  description?: string;
  learningPathId?: string;
  noteCount: number;
  updatedAt: string;
}

export interface NoteSummaryDTO {
  id: string;
  notebookId: string;
  topicId?: string;
  title: string;
  excerpt: string;
  tags: string[];
  isFavorite: boolean;
  version: number;
  updatedAt: string;
}

export interface NoteDetailDTO {
  id: string;
  notebookId: string;
  topicId?: string;
  title: string;
  content: TipTapDoc;
  tags: string[];
  isFavorite: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}
