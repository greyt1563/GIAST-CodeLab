import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';

export interface LessonRef { id: string; path: string; title: string; week: number; env: 'scratch' | 'colab' | 'python' | null; starter: string | null; notebook: string | null }
export const LESSONS: LessonRef[] = JSON.parse(readFileSync(join(process.cwd(), 'tests/e2e/lessons.json'), 'utf8'));

/** Collect console errors, page errors and failed requests (ignoring the deliberate offline Scratch asset host). */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  return errors;
}
