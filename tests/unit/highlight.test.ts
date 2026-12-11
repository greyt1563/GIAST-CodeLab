import { describe, expect, it } from 'vitest';
import { CODE_EXAMPLES } from '../../content/code-examples';
import { highlight, tokenLines, type HighlightLanguage } from '../../src/utils/highlight';

const SAMPLES: [HighlightLanguage, string][] = [
  ['python', 'def greet(name):\n    # say hi\n    print(f"Hi {name}!")  # done\n    return 3.5\n'],
  ['python', "s = '''multi\nline'''\nx = 'unterminated\n"],
  ['javascript', 'const x = `t ${a}`; // c\n/* block */ for (let i = 0; i < 3; i++) log(i);'],
  ['html', '<!-- note --><a href="x.html" class=\'b\'>Link &amp; more</a>\n<br/>'],
  ['css', '/* c */ .card > p { color: #333; margin: 0 4px; }\n@media (max-width: 600px) { a { b: c } }'],
  ['python', ''],
];

describe('highlight', () => {
  it.each(SAMPLES)('never changes the code (%s)', (lang, code) => {
    expect(highlight(code, lang).map((t) => t.text).join('')).toBe(code);
  });

  it('never changes any lesson code example and splits it into the right number of lines', () => {
    for (const examples of Object.values(CODE_EXAMPLES))
      for (const ex of examples) {
        const lang = ex.language as HighlightLanguage;
        const tokens = highlight(ex.code, lang);
        expect(tokens.map((t) => t.text).join('')).toBe(ex.code);
        expect(tokenLines(tokens)).toHaveLength(ex.code.split('\n').length);
      }
  });

  it('marks keywords, strings, comments, numbers and functions', () => {
    const kinds = (code: string) => Object.fromEntries(highlight(code, 'python').filter((t) => t.kind !== 'plain').map((t) => [t.text, t.kind]));
    expect(kinds('for i in range(3): # loop\n  x = "hi"')).toMatchObject({ for: 'kw', in: 'kw', range: 'kw', '3': 'num', '# loop': 'com', '"hi"': 'str' });
    expect(kinds('greet(1)')).toMatchObject({ greet: 'fn' });
  });
});
