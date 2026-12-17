import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';
import { describedBy, FieldError, FieldHint } from './field';

export type Choice = {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
};

/**
 * A set of radio buttons with a visible legend. Each choice is a large, bordered
 * target. `inputProps` is spread on every radio (react-hook-form's register()).
 * Pass `value` to control which choice is checked (with an onChange in inputProps).
 */
export function ChoiceGroup(props: {
  id: string;
  legend: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  choices: Choice[];
  inputProps: InputHTMLAttributes<HTMLInputElement> & { name: string };
  value?: string;
  columns?: 1 | 2;
}) {
  const { id, legend, hint, error, choices, inputProps, value, columns = 2 } = props;
  return (
    <fieldset
      id={id}
      aria-describedby={describedBy(id, { hint, error })}
      className="flex flex-col gap-1.5"
    >
      <legend className="mb-1.5 text-[15px] font-medium text-ink">{legend}</legend>
      {hint ? <FieldHint id={id}>{hint}</FieldHint> : null}
      {error ? <FieldError id={id}>{error}</FieldError> : null}
      <div className={cn('grid gap-2', columns === 2 && 'sm:grid-cols-2')}>
        {choices.map((choice) => (
          <label
            key={choice.value}
            className={cn(
              'flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border bg-paper px-3.5 py-3 transition-colors',
              'border-line hover:border-brand-light has-checked:border-brand-bright has-checked:bg-brand-tint',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand',
              error ? 'border-danger' : null,
            )}
          >
            <input
              type="radio"
              value={choice.value}
              aria-invalid={error ? true : undefined}
              className="mt-1 size-4 shrink-0 accent-brand focus-visible:outline-none"
              {...inputProps}
              {...(value === undefined ? {} : { checked: value === choice.value })}
            />
            <span className="flex flex-col">
              <span className="flex items-center gap-2 text-[15px] font-medium text-ink">
                {choice.icon}
                {choice.label}
              </span>
              {choice.description ? (
                <span className="text-sm text-muted">{choice.description}</span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
