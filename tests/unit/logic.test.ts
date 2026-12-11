import { describe, expect, it } from 'vitest';
import { runGrid, shortestPath } from '../../src/activities/grid';
import { polygonMatches, turtlePath } from '../../src/activities/graphics';
import { seededRandom, shuffledIndices } from '../../src/activities/common';
import { ANIMALS, FRUIT, PETS_BIASED, SHAPES, accuracy, accuracyByGroup, predict } from '../../src/activities/datasets';
import { colabGithubUrl } from '../../src/python/colab';
import type { GridWorld } from '../../src/activities/types';

const world: GridWorld = { cols: 4, rows: 3, start: [0, 0], goal: [3, 0], walls: [[1, 0]], items: [[0, 2]] };

describe('grid rover', () => {
  it('reaches the goal, crashes into walls and edges', () => {
    expect(runGrid(world, ['down', 'right', 'right', 'right', 'up']).outcome).toBe('goal');
    expect(runGrid(world, ['right']).outcome).toBe('crash-wall');
    expect(runGrid(world, ['up']).outcome).toBe('crash-edge');
    expect(runGrid(world, ['down']).outcome).toBe('stopped');
  });
  it('repeats a program', () => {
    const w: GridWorld = { cols: 5, rows: 1, start: [0, 0], goal: [4, 0] };
    expect(runGrid(w, ['right'], 4).outcome).toBe('goal');
    expect(runGrid(w, ['right'], 3).outcome).toBe('stopped');
  });
  it('finds the shortest path, optionally collecting every item', () => {
    expect(shortestPath(world)).toBe(5);
    expect(shortestPath(world, true)).toBe(7);
    expect(shortestPath({ cols: 3, rows: 1, start: [0, 0], goal: [2, 0], walls: [[1, 0]] })).toBeLessThanOrEqual(0);
  });
});

describe('turtle geometry', () => {
  it('closes regular polygons and stars', () => {
    expect(turtlePath(4, 50, 90).closes).toBe(true);
    expect(turtlePath(6, 50, 60).closes).toBe(true);
    expect(turtlePath(5, 50, 144).closes).toBe(true);
    expect(turtlePath(5, 50, 70).closes).toBe(false);
    expect(polygonMatches(6, 6, 60)).toBe(true);
    expect(polygonMatches(6, 6, 50)).toBe(false);
    expect(polygonMatches(-5, 5, 144)).toBe(true);
  });
});

describe('shuffling', () => {
  it('is deterministic per seed and never the identity order', () => {
    expect(seededRandom('a')()).toBe(seededRandom('a')());
    for (let n = 2; n < 9; n++) {
      const s = shuffledIndices(n, `seed-${n}`);
      expect([...s].sort((a, b) => a - b)).toEqual([...Array(n).keys()]);
      expect(s).not.toEqual([...Array(n).keys()]);
    }
  });
});

describe('nearest-neighbour classifier', () => {
  it('learns fruit from a full training set, and fails on unseen colours with a narrow one', () => {
    expect(accuracy(FRUIT.test, FRUIT.train, FRUIT.features)).toBe(1);
    const redApplesOnly = FRUIT.train.filter((e) => e.label !== 'Apple' || e.features.red === 1);
    expect(accuracy(FRUIT.test, redApplesOnly, FRUIT.features)).toBeLessThan(1);
  });
  it('calls the dolphin a fish until sea mammals are added', () => {
    const dolphin = ANIMALS.test.find((e) => /dolphin/i.test(e.name))!;
    const start = ANIMALS.train.filter((e) => ANIMALS.defaultSelected?.includes(e.id));
    expect(predict(dolphin, start, ANIMALS.features).label).toBe('Fish');
    expect(predict(dolphin, ANIMALS.train, ANIMALS.features).label).toBe('Mammal');
  });
  it('shows bias with an unbalanced pet dataset and fairness with a diverse one', () => {
    const [a, b] = Object.values(PETS_BIASED.trainSets!);
    const groupsA = accuracyByGroup(PETS_BIASED.test, a, PETS_BIASED.features);
    expect(groupsA['black cats'].right).toBe(0);
    expect(groupsA['orange cats'].right).toBe(groupsA['orange cats'].total);
    expect(accuracy(PETS_BIASED.test, b, PETS_BIASED.features)).toBe(1);
  });
  it('reports confidence between 0.5 and 1 and handles empty training data', () => {
    const p = predict(SHAPES.test[0], SHAPES.train, SHAPES.features);
    expect(p.label).toBe('Round');
    expect(p.confidence).toBeGreaterThanOrEqual(0.5);
    expect(p.confidence).toBeLessThanOrEqual(1);
    expect(predict(SHAPES.test[0], [], SHAPES.features).label).toBeNull();
  });
});

describe('Colab links', () => {
  it('builds direct links only for a valid GitHub path and notebook name', () => {
    expect(colabGithubUrl('yi-58-meet-python.ipynb', undefined)).toBeNull();
    expect(colabGithubUrl('yi-58-meet-python.ipynb', 'giast/codelab/blob/main/public/notebooks')).toBe(
      'https://colab.research.google.com/github/giast/codelab/blob/main/public/notebooks/yi-58-meet-python.ipynb',
    );
    expect(colabGithubUrl('x.ipynb', 'https://github.com/giast/codelab/blob/main/nb/')).toBe('https://colab.research.google.com/github/giast/codelab/blob/main/nb/x.ipynb');
    expect(colabGithubUrl('x.ipynb', 'not a path')).toBeNull();
    expect(colabGithubUrl('../evil.ipynb', 'a/b/blob/main')).toBeNull();
  });
});
