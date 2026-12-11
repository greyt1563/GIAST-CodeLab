/**
 * A very small syntax highlighter for lesson code examples (Python, JavaScript,
 * HTML and CSS). It only splits text into coloured tokens; it never changes the
 * code, so tokens joined together always equal the original source (tested).
 * The editors in Python Lab and Web Lab keep using CodeMirror.
 */
export type TokenKind = 'kw' | 'str' | 'com' | 'num' | 'fn' | 'tag' | 'attr' | 'prop' | 'plain';
export interface Token {
  kind: TokenKind;
  text: string;
}
export type HighlightLanguage = 'python' | 'javascript' | 'html' | 'css';

const PY_KW = new Set(
  'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda match case nonlocal not or pass raise return try while with yield print input len range int float str bool type list dict set tuple'.split(
    ' ',
  ),
);
const JS_KW = new Set(
  'const let var function return if else for while do break continue new class extends import export from of in typeof instanceof try catch finally throw async await true false null undefined this switch case default'.split(' '),
);

interface Rule {
  re: RegExp;
  kind: TokenKind | ((m: string) => TokenKind);
}

const RULES: Record<HighlightLanguage, Rule[]> = {
  python: [
    { re: /#[^\n]*/y, kind: 'com' },
    { re: /[rbfRBF]{0,2}("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y, kind: 'str' },
    { re: /\b\d+(\.\d+)?\b/y, kind: 'num' },
    { re: /[A-Za-z_]\w*(?=\()/y, kind: (m) => (PY_KW.has(m) ? 'kw' : 'fn') },
    { re: /[A-Za-z_]\w*/y, kind: (m) => (PY_KW.has(m) ? 'kw' : 'plain') },
  ],
  javascript: [
    { re: /\/\/[^\n]*|\/\*[\s\S]*?\*\//y, kind: 'com' },
    { re: /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/y, kind: 'str' },
    { re: /\b\d+(\.\d+)?\b/y, kind: 'num' },
    { re: /[A-Za-z_$][\w$]*(?=\()/y, kind: (m) => (JS_KW.has(m) ? 'kw' : 'fn') },
    { re: /[A-Za-z_$][\w$]*/y, kind: (m) => (JS_KW.has(m) ? 'kw' : 'plain') },
  ],
  html: [
    { re: /<!--[\s\S]*?-->/y, kind: 'com' },
    { re: /<\/?[A-Za-z][\w-]*|\/?>/y, kind: 'tag' },
    { re: /"[^"]*"|'[^']*'/y, kind: 'str' },
    { re: /[A-Za-z-]+(?==)/y, kind: 'attr' },
  ],
  css: [
    { re: /\/\*[\s\S]*?\*\//y, kind: 'com' },
    { re: /"[^"]*"|'[^']*'/y, kind: 'str' },
    { re: /[A-Za-z-]+(?=\s*:)/y, kind: 'prop' },
    { re: /#[0-9a-fA-F]{3,8}\b|\b\d+(\.\d+)?(px|rem|em|%|vh|vw|s)?\b/y, kind: 'num' },
  ],
};

export function highlight(code: string, language: HighlightLanguage): Token[] {
  const rules = RULES[language];
  const out: Token[] = [];
  let plain = '';
  let i = 0;
  const flush = () => {
    if (plain) out.push({ kind: 'plain', text: plain });
    plain = '';
  };
  outer: while (i < code.length) {
    for (const r of rules) {
      r.re.lastIndex = i;
      const m = r.re.exec(code);
      if (m && m[0].length > 0) {
        const kind = typeof r.kind === 'function' ? r.kind(m[0]) : r.kind;
        if (kind === 'plain') plain += m[0];
        else {
          flush();
          out.push({ kind, text: m[0] });
        }
        i += m[0].length;
        continue outer;
      }
    }
    plain += code[i];
    i++;
  }
  flush();
  return out;
}

/** Split tokens into lines (a token that spans lines, like a docstring, is split too). */
export function tokenLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const t of tokens) {
    const parts = t.text.split('\n');
    parts.forEach((p, i) => {
      if (i > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ kind: t.kind, text: p });
    });
  }
  return lines;
}
