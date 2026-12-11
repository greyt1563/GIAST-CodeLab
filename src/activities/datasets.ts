/**
 * Small, preloaded, made-up datasets for the in-browser AI literacy activities.
 * No camera, no uploads and no external AI service are used.
 * Each example has numeric features between 0 and 1.
 */

export interface Example {
  id: string;
  name: string;
  emoji: string;
  label: string;
  features: Record<string, number>;
  /** Group used for fairness reporting (e.g. fur colour). */
  group?: string;
}

export interface Dataset {
  id: string;
  labels: string[];
  features: string[];
  /** Features the student can switch on and off. */
  selectableFeatures?: boolean;
  /** Pool of labelled examples the student can put into the training set. */
  train: Example[];
  /** Ids of pool examples selected at the start (default: none). */
  defaultSelected?: string[];
  /** Alternative training sets (for the bias experiment). */
  trainSets?: Record<string, Example[]>;
  test: Example[];
}

const ex = (id: string, name: string, emoji: string, label: string, features: Record<string, number>, group?: string): Example => ({ id, name, emoji, label, features, group });

// ---------- Fruit ----------
const fruit = (id: string, name: string, emoji: string, label: string, colour: 'red' | 'green' | 'yellow' | 'orange', length: number, round: number) =>
  ex(id, name, emoji, label, { red: +(colour === 'red'), green: +(colour === 'green'), yellow: +(colour === 'yellow'), orange: +(colour === 'orange'), long: length, round }, colour);

export const FRUIT: Dataset = {
  id: 'fruit',
  labels: ['Apple', 'Banana', 'Orange'],
  features: ['red', 'green', 'yellow', 'orange', 'long', 'round'],
  train: [
    fruit('f1', 'Red apple', '🍎', 'Apple', 'red', 0.3, 0.9),
    fruit('f2', 'Small red apple', '🍎', 'Apple', 'red', 0.25, 0.95),
    fruit('f3', 'Green apple', '🍏', 'Apple', 'green', 0.3, 0.9),
    fruit('f4', 'Yellow apple', '🍏', 'Apple', 'yellow', 0.3, 0.85),
    fruit('f5', 'Banana', '🍌', 'Banana', 'yellow', 0.9, 0.1),
    fruit('f6', 'Long banana', '🍌', 'Banana', 'yellow', 1, 0.05),
    fruit('f7', 'Green banana', '🍌', 'Banana', 'green', 0.85, 0.1),
    fruit('f8', 'Orange', '🍊', 'Orange', 'orange', 0.3, 1),
    fruit('f9', 'Big orange', '🍊', 'Orange', 'orange', 0.35, 0.95),
  ],
  test: [
    fruit('t1', 'Shiny red apple', '🍎', 'Apple', 'red', 0.28, 0.92),
    fruit('t2', 'Green apple', '🍏', 'Apple', 'green', 0.32, 0.88),
    fruit('t3', 'Ripe banana', '🍌', 'Banana', 'yellow', 0.95, 0.08),
    fruit('t4', 'Unripe green banana', '🍌', 'Banana', 'green', 0.9, 0.1),
    fruit('t5', 'Mandarin orange', '🍊', 'Orange', 'orange', 0.25, 0.97),
    fruit('t6', 'Golden apple', '🍏', 'Apple', 'yellow', 0.3, 0.9),
  ],
};

// ---------- Animals ----------
const animal = (id: string, name: string, emoji: string, label: string, f: Partial<Record<'legs' | 'fur' | 'fins' | 'wings' | 'water' | 'breathesAir' | 'feathers', number>>) =>
  ex(id, name, emoji, label, { legs: 0, fur: 0, fins: 0, wings: 0, water: 0, breathesAir: 1, feathers: 0, ...f });

export const ANIMALS: Dataset = {
  id: 'animals',
  labels: ['Mammal', 'Bird', 'Fish'],
  features: ['legs', 'fur', 'fins', 'wings', 'water', 'breathesAir', 'feathers'],
  selectableFeatures: true,
  train: [
    animal('a1', 'Dog', '🐕', 'Mammal', { legs: 1, fur: 1 }),
    animal('a2', 'Cat', '🐈', 'Mammal', { legs: 1, fur: 1 }),
    animal('a3', 'Horse', '🐎', 'Mammal', { legs: 1, fur: 1 }),
    animal('a4', 'Eagle', '🦅', 'Bird', { legs: 0.5, wings: 1, feathers: 1 }),
    animal('a5', 'Parrot', '🦜', 'Bird', { legs: 0.5, wings: 1, feathers: 1 }),
    animal('a6', 'Duck', '🦆', 'Bird', { legs: 0.5, wings: 1, feathers: 1, water: 0.5 }),
    animal('a7', 'Goldfish', '🐟', 'Fish', { fins: 1, water: 1, breathesAir: 0 }),
    animal('a8', 'Shark', '🦈', 'Fish', { fins: 1, water: 1, breathesAir: 0 }),
    animal('a9', 'Tropical fish', '🐠', 'Fish', { fins: 1, water: 1, breathesAir: 0 }),
    animal('a10', 'Whale', '🐋', 'Mammal', { fins: 1, water: 1, breathesAir: 1 }),
    animal('a11', 'Seal', '🦭', 'Mammal', { fins: 1, water: 1, breathesAir: 1, fur: 0.5 }),
  ],
  defaultSelected: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9'],
  test: [
    animal('b1', 'Rabbit', '🐇', 'Mammal', { legs: 1, fur: 1 }),
    animal('b2', 'Owl', '🦉', 'Bird', { legs: 0.5, wings: 1, feathers: 1 }),
    animal('b3', 'Puffer fish', '🐡', 'Fish', { fins: 1, water: 1, breathesAir: 0 }),
    animal('b4', 'Dolphin', '🐬', 'Mammal', { fins: 1, water: 1, breathesAir: 1 }),
    animal('b5', 'Penguin', '🐧', 'Bird', { legs: 0.5, wings: 0.5, feathers: 1, water: 0.5 }),
    animal('b6', 'Bat', '🦇', 'Mammal', { legs: 0.5, fur: 1, wings: 1 }),
  ],
};

// ---------- Pets (bias experiment) ----------
type Colour = 'orange' | 'black' | 'white' | 'tabby';
const pet = (id: string, label: 'Cat' | 'Dog', colour: Colour, size: number, ears: number, snout: number) =>
  ex(
    id,
    `${colour[0].toUpperCase() + colour.slice(1)} ${label.toLowerCase()}`,
    label === 'Cat' ? '🐈' : '🐕',
    label,
    { orange: +(colour === 'orange'), black: +(colour === 'black'), white: +(colour === 'white'), tabby: +(colour === 'tabby'), size, pointyEars: ears, longSnout: snout },
    `${colour} ${label.toLowerCase()}s`,
  );

const DOGS_MIXED = [pet('d1', 'Dog', 'black', 0.6, 0.4, 0.6), pet('d2', 'Dog', 'white', 0.3, 0.5, 0.5), pet('d3', 'Dog', 'tabby', 0.7, 0.3, 0.7), pet('d4', 'Dog', 'black', 0.4, 0.6, 0.5), pet('d5', 'Dog', 'white', 0.8, 0.2, 0.8), pet('d6', 'Dog', 'orange', 0.5, 0.3, 0.6)];

export const PETS_BIASED: Dataset = {
  id: 'pets-biased',
  labels: ['Cat', 'Dog'],
  features: ['orange', 'black', 'white', 'tabby', 'size', 'pointyEars', 'longSnout'],
  train: [],
  trainSets: {
    'Dataset A (unbalanced: every cat is orange)': [pet('c1', 'Cat', 'orange', 0.3, 0.8, 0.3), pet('c2', 'Cat', 'orange', 0.35, 0.7, 0.35), pet('c3', 'Cat', 'orange', 0.3, 0.75, 0.3), pet('c4', 'Cat', 'orange', 0.25, 0.8, 0.25), pet('c5', 'Cat', 'orange', 0.3, 0.7, 0.3), pet('c6', 'Cat', 'orange', 0.35, 0.8, 0.3), ...DOGS_MIXED],
    'Dataset B (diverse cats)': [pet('e1', 'Cat', 'orange', 0.3, 0.8, 0.3), pet('e2', 'Cat', 'black', 0.3, 0.75, 0.3), pet('e3', 'Cat', 'white', 0.3, 0.8, 0.25), pet('e4', 'Cat', 'tabby', 0.35, 0.7, 0.3), pet('e5', 'Cat', 'black', 0.25, 0.8, 0.3), pet('e6', 'Cat', 'tabby', 0.3, 0.75, 0.35), pet('e7', 'Cat', 'white', 0.28, 0.75, 0.3), ...DOGS_MIXED],
  },
  test: [
    pet('p1', 'Cat', 'orange', 0.3, 0.75, 0.3),
    pet('p2', 'Cat', 'orange', 0.32, 0.8, 0.28),
    pet('p3', 'Cat', 'black', 0.3, 0.8, 0.3),
    pet('p4', 'Cat', 'black', 0.28, 0.75, 0.32),
    pet('p5', 'Cat', 'white', 0.3, 0.7, 0.3),
    pet('p6', 'Cat', 'tabby', 0.33, 0.8, 0.3),
    pet('p7', 'Dog', 'black', 0.6, 0.35, 0.65),
    pet('p8', 'Dog', 'white', 0.5, 0.4, 0.6),
    pet('p9', 'Dog', 'orange', 0.6, 0.3, 0.7),
    pet('p10', 'Dog', 'tabby', 0.55, 0.4, 0.6),
  ],
};

// ---------- Shapes ----------
const shape = (id: string, name: string, emoji: string, label: string, corners: number, round: number) => ex(id, name, emoji, label, { corners: corners / 8, round });
export const SHAPES: Dataset = {
  id: 'shapes',
  labels: ['Round', 'Pointy'],
  features: ['corners', 'round'],
  train: [shape('s1', 'Circle', '⚪', 'Round', 0, 1), shape('s2', 'Oval', '🥚', 'Round', 0, 0.8), shape('s3', 'Triangle', '🔺', 'Pointy', 3, 0), shape('s4', 'Star', '⭐', 'Pointy', 5, 0.1)],
  test: [shape('s5', 'Ball', '🏀', 'Round', 0, 1), shape('s6', 'Diamond', '🔷', 'Pointy', 4, 0)],
};

export const DATASETS: Record<string, Dataset> = { fruit: FRUIT, animals: ANIMALS, 'pets-biased': PETS_BIASED, shapes: SHAPES };

// ---------- k-nearest-neighbours classifier ----------
export interface Prediction {
  label: string | null;
  confidence: number;
  neighbours: Example[];
}

export function distance(a: Example, b: Example, features: string[]): number {
  let d = 0;
  for (const f of features) d += ((a.features[f] ?? 0) - (b.features[f] ?? 0)) ** 2;
  return Math.sqrt(d);
}

/**
 * Predict by finding the most similar training example (nearest neighbour).
 * Confidence compares the distance to the closest example of the predicted label
 * with the distance to the closest example of any other label (0.5 = unsure, 1 = sure).
 */
export function predict(item: Example, train: Example[], features: string[]): Prediction {
  if (!train.length || !features.length) return { label: null, confidence: 0, neighbours: [] };
  const sorted = train
    .map((t) => ({ t, d: distance(item, t, features) }))
    .sort((a, b) => a.d - b.d || a.t.id.localeCompare(b.t.id));
  const best = sorted[0];
  const other = sorted.find((x) => x.t.label !== best.t.label);
  const confidence = !other ? 1 : other.d + best.d === 0 ? 0.5 : other.d / (other.d + best.d);
  return { label: best.t.label, confidence, neighbours: sorted.slice(0, 3).map((x) => x.t) };
}

export function accuracy(test: Example[], train: Example[], features: string[]): number {
  if (!test.length) return 0;
  return test.filter((t) => predict(t, train, features).label === t.label).length / test.length;
}

export function accuracyByGroup(test: Example[], train: Example[], features: string[]): Record<string, { right: number; total: number }> {
  const out: Record<string, { right: number; total: number }> = {};
  for (const t of test) {
    const g = t.group ?? 'all';
    out[g] = out[g] ?? { right: 0, total: 0 };
    out[g].total++;
    if (predict(t, train, features).label === t.label) out[g].right++;
  }
  return out;
}
