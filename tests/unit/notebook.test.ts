/** Python Lab notebook: cells saved as one .py program, output pieces and hints. */
import { describe, expect, it } from 'vitest';
import { NOTEBOOK_STARTER } from '../../content/python-lab-examples';
import { appendOutput, cellToRunFirst, definesName, nameCells, parseCells, serializeCells } from '../../src/python/notebook';

describe('cells in one .py file', () => {
  it('opens code saved before the notebook existed as one unchanged cell', () => {
    const old = 'import turtle\n\nprint("hi")\n';
    expect(parseCells(old)).toEqual([old]);
    expect(serializeCells([old])).toBe(old);
    expect(parseCells('')).toEqual(['']);
  });
  it('round-trips several cells, including empty ones and blank lines inside a cell', () => {
    const cells = ['a = 1', '', 'def f():\n    return a\n\nprint(f())'];
    const file = serializeCells(cells);
    expect(file.startsWith('# %%\na = 1\n')).toBe(true);
    expect(parseCells(file)).toEqual(cells);
    expect(serializeCells(parseCells(file))).toBe(file);
  });
  it('accepts cell files from other tools and keeps code above the first marker', () => {
    expect(parseCells('import math\n#%% Title\nx = 1\n# %% [markdown]\n# note')).toEqual(['import math', 'x = 1', '# note']);
  });
  it('the starter has three cells', () => expect(parseCells(NOTEBOOK_STARTER)).toHaveLength(3));
});

describe('output and hints', () => {
  it('joins printed text and drops the start of very long output', () => {
    let l = appendOutput([], { kind: 'out', text: 'a' });
    l = appendOutput(l, { kind: 'out', text: 'b\n' });
    expect(l).toEqual([{ kind: 'out', text: 'ab\n' }]);
    l = appendOutput(l, { kind: 'info', text: 'x'.repeat(60_000) });
    expect(l).toHaveLength(1);
  });
  it('shows cells by their place on the page', () => {
    expect(nameCells('File "<cell-7>", line 1\nFile "<cell-9>", line 2', [3, 7])).toBe('File "Cell 2", line 1\nFile "a deleted cell", line 2');
  });
  it('knows which code creates a name', () => {
    for (const code of ['x = 1', 'a, x = 1, 2', 'x, a = 1, 2', 'def x():\n    pass', 'class x:\n    pass', 'import x', 'import numpy as x', 'from m import y, x', 'for x in range(3):\n    pass']) expect(definesName(code, 'x'), code).toBe(true);
    for (const code of ['print(x)', 'x == 1', 'xy = 1', '    x = 1', '# x = 1']) expect(definesName(code, 'x'), code).toBe(false);
  });
  it('names the cell to run first only if it has not run yet', () => {
    const cells = [{ code: 'score = 1', hasRun: false }, { code: 'print(score)', hasRun: false }];
    expect(cellToRunFirst("name 'score' is not defined", cells, 1)).toBe(0);
    expect(cellToRunFirst("name 'score' is not defined", [{ ...cells[0], hasRun: true }, cells[1]], 1)).toBe(-1);
    expect(cellToRunFirst('something else', cells, 1)).toBe(-1);
  });
});
