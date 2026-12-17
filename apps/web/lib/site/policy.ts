// Turns a policy text file into blocks a page can render, with the rules of the approved
// prototype's `privacy()` (design/prototypes/website/src/app.js):
//   line 1   the title, line 2   the effective date
//   "## "    a section heading       "- "   a list item
//   "| a | b" a table row (the first row is the header)
//   "> "     an address line         other  a paragraph
// "[…]" marks a blank still to be filled in (a placeholder).
// Pure: no React and no file system, so it is easy to test.

/** A run of text; placeholder runs are the blanks such as "[Name]". */
export type Run = { text: string; placeholder: boolean };
export type Inline = Run[];

export type PolicyBlock =
  | { kind: 'heading'; text: Inline }
  | { kind: 'paragraph'; text: Inline }
  | { kind: 'list'; items: Inline[] }
  | { kind: 'table'; head: [Inline, Inline]; rows: [Inline, Inline][] }
  | { kind: 'address'; lines: Inline[] };

export type PolicyDocument = {
  title: string;
  effective: Inline;
  blocks: PolicyBlock[];
  /** Every blank still to be filled in, once each, in the order they appear. */
  placeholders: string[];
};

/** Splits a line into plain text and "[…]" placeholders. */
export function splitPlaceholders(line: string): Inline {
  const runs: Inline = [];
  const pattern = /\[([^\]]+)\]/g;
  let last = 0;
  for (const match of line.matchAll(pattern)) {
    if (match.index > last) runs.push({ text: line.slice(last, match.index), placeholder: false });
    runs.push({ text: match[0], placeholder: true });
    last = match.index + match[0].length;
  }
  if (last < line.length) runs.push({ text: line.slice(last), placeholder: false });
  return runs;
}

function tableCells(line: string): [Inline, Inline] {
  const [first = '', second = ''] = line
    .slice(2)
    .split('|')
    .map((cell) => cell.trim());
  return [splitPlaceholders(first), splitPlaceholders(second)];
}

export function parsePolicy(source: string): PolicyDocument {
  const lines = source.replace(/\r\n/g, '\n').trim().split('\n');
  const title = (lines[0] ?? '').trim();
  const effective = splitPlaceholders((lines[1] ?? '').trim());
  const blocks: PolicyBlock[] = [];

  for (const raw of lines.slice(2)) {
    const line = raw.trim();
    if (line === '') continue;
    const previous = blocks.at(-1);

    if (line.startsWith('## ')) {
      blocks.push({ kind: 'heading', text: splitPlaceholders(line.slice(3)) });
    } else if (line.startsWith('- ')) {
      const item = splitPlaceholders(line.slice(2));
      if (previous?.kind === 'list') previous.items.push(item);
      else blocks.push({ kind: 'list', items: [item] });
    } else if (line.startsWith('| ')) {
      const cells = tableCells(line);
      if (previous?.kind === 'table') previous.rows.push(cells);
      else blocks.push({ kind: 'table', head: cells, rows: [] });
    } else if (line.startsWith('> ')) {
      const address = splitPlaceholders(line.slice(2));
      if (previous?.kind === 'address') previous.lines.push(address);
      else blocks.push({ kind: 'address', lines: [address] });
    } else {
      blocks.push({ kind: 'paragraph', text: splitPlaceholders(line) });
    }
  }

  const placeholders = [
    ...new Set(
      [lines[0] ?? '', ...lines.slice(1)].flatMap((line) =>
        splitPlaceholders(line)
          .filter((run) => run.placeholder)
          .map((run) => run.text),
      ),
    ),
  ];
  return { title, effective, blocks, placeholders };
}
