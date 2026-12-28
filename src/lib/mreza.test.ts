import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Čuva dizajn: razmaci na mreži 8 (4 u sitnim dijelovima) i samo šest veličina slova (docs/DESIGN.md).
const files = readdirSync('src', { recursive: true }).map((f) => `src/${String(f).replaceAll('\\', '/')}`)
  .filter((f) => f.endsWith('.tsx') && !f.endsWith('Poster.tsx'));
const find = (re: RegExp) => files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(re)].map((m) => `${f}: ${m[0]}`));

describe('dizajn', () => {
  it('razmaci su na mreži', () => {
    expect(files.length).toBeGreaterThan(30);
    expect(find(/(?<![\w-])(?:p[xytblr]?|m[xytblr]?|gap(?:-[xy])?|space-[xy])-(?:\d+\.5|3|5|7|9|11)(?![\w./-])/g)).toEqual([]);
  });
  it('slova su iz ljestvice', () => {
    expect(find(/(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl|\[[\d.]+px\])(?![\w-])/g)).toEqual([]);
  });
});
