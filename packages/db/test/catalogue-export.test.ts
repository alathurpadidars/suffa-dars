import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The website builds its sample catalogue from `@suffa/db/catalogue`
// (src/seed/courses.ts, #98). That file is bundled into the browser, so it must
// stay plain data: no imports of the database driver, Node or anything else.
describe('@suffa/db/catalogue', () => {
  it('imports nothing', () => {
    const source = readFileSync(new URL('../src/seed/courses.ts', import.meta.url), 'utf8');
    expect(source).not.toMatch(/^\s*import\s/m);
  });
});
