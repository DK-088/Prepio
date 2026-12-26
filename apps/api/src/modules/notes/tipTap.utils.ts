export function extractPlainText(doc: unknown): string {
  const parts: string[] = [];

  function walk(node: unknown, depth = 0) {
    if (depth > 40 || typeof node !== 'object' || node === null) return;
    const obj = node as Record<string, unknown>;

    if (typeof obj.text === 'string') {
      parts.push(obj.text);
    }

    if (Array.isArray(obj.content)) {
      for (const child of obj.content) {
        walk(child, depth + 1);
      }
      if (obj.type === 'paragraph' || obj.type === 'heading' || obj.type === 'listItem' || obj.type === 'codeBlock') {
        parts.push(' ');
      }
    }
  }

  walk(doc);
  return parts.join('').replace(/\s+/g, ' ').trim();
}
