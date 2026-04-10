// src/db/generateId.ts — Simple ID generator for primary keys

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}
