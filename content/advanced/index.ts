/**
 * GIAST NextGen Coders Lab — Advanced Program (ages 13–14): lesson content for all 96 weeks.
 * The session plans come from content/source/advanced.pdf-extract.json; these files add the
 * student-facing CodeLab content (explanations, activities, Python Lab / Web Lab starters).
 */
import type { AdvancedLessonContent } from '../../src/courses/types';
import { lessons as m1a } from './module-1a';
import { lessons as m1b } from './module-1b';
import { lessons as m2a } from './module-2a';
import { lessons as m2b } from './module-2b';
import { lessons as m3a } from './module-3a';
import { lessons as m3b } from './module-3b';
import { lessons as m4a } from './module-4a';
import { lessons as m4b } from './module-4b';

export const ADVANCED_CONTENT: AdvancedLessonContent[] = [...m1a, ...m1b, ...m2a, ...m2b, ...m3a, ...m3b, ...m4a, ...m4b];
