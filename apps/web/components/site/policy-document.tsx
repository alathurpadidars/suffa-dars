import { useTranslations } from 'next-intl';
import type { Inline, PolicyBlock } from '@/lib/site/policy';

// A policy text (privacy now, refund later) as the approved prototype shows it
// (`.policy` in design/prototypes/website/src/extra.css): section headings, muted
// paragraphs and lists, the providers in a box, and blanks highlighted in yellow.

/** Text with its "[…]" blanks highlighted; screen readers hear "To be filled in:" first. */
export function PolicyText({ text, onDark = false }: { text: Inline; onDark?: boolean }) {
  const t = useTranslations('site.policy');
  return (
    <>
      {text.map((run, index) =>
        run.placeholder ? (
          <mark
            // Runs never move, so their position is a stable key.
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, never reordered
            key={index}
            className={
              onDark
                ? 'rounded bg-[#f4bc5555] px-1 text-white'
                : 'rounded bg-[#f4bc5540] px-[3px] text-inherit'
            }
          >
            <span className="sr-only">{t('placeholder')} </span>
            {run.text}
          </mark>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, never reordered
          <span key={index}>{run.text}</span>
        ),
      )}
    </>
  );
}

const textClass = 'mb-2.5 max-w-[75ch] text-muted';

export function PolicyBlocks({ blocks }: { blocks: readonly PolicyBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, never reordered
        <PolicyBlockView key={index} block={block} />
      ))}
    </>
  );
}

function PolicyBlockView({ block }: { block: PolicyBlock }) {
  switch (block.kind) {
    case 'heading':
      return (
        <h2 className="mt-8 mb-2.5 font-display text-2xl leading-[1.15] font-bold text-ink">
          <PolicyText text={block.text} />
        </h2>
      );
    case 'paragraph':
      return (
        <p className={textClass}>
          <PolicyText text={block.text} />
        </p>
      );
    case 'list':
      return (
        <ul className="list-disc ps-10">
          {block.items.map((item, itemIndex) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, never reordered
            <li key={itemIndex} className={textClass}>
              <PolicyText text={item} />
            </li>
          ))}
        </ul>
      );
    case 'table':
      return (
        <div className="mt-2.5 mb-[18px] rounded-[24px] border border-line bg-paper px-[clamp(18px,3vw,28px)] py-2">
          <table className="w-full border-collapse text-[15px]">
            <thead>
              <tr className="border-b border-line">
                {block.head.map((cell, cellIndex) => (
                  <th
                    // biome-ignore lint/suspicious/noArrayIndexKey: two fixed columns
                    key={cellIndex}
                    scope="col"
                    className={
                      cellIndex === 0
                        ? 'py-3 pe-4 text-start font-normal text-muted'
                        : 'py-3 text-end font-bold text-ink'
                    }
                  >
                    <PolicyText text={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map(([name, purpose], rowIndex) => (
                <tr
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, never reordered
                  key={rowIndex}
                  className="border-b border-line last:border-b-0"
                >
                  <th scope="row" className="py-3 pe-4 text-start align-top font-normal text-muted">
                    <PolicyText text={name} />
                  </th>
                  <td className="py-3 text-end align-top font-bold text-ink">
                    <PolicyText text={purpose} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'address':
      return (
        <address className="not-italic">
          {block.lines.map((line, lineIndex) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, never reordered
            <p key={lineIndex} className={textClass}>
              <PolicyText text={line} />
            </p>
          ))}
        </address>
      );
  }
}
