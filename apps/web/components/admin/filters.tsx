'use client';

import { cn, Input } from '@suffa/ui';
import { Search } from 'lucide-react';
import { useId } from 'react';

export function SearchField(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="flex w-full flex-col gap-1.5 md:max-w-sm">
      <label htmlFor={id} className="text-[15px] font-medium text-ink">
        {props.label}
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        />
        <Input
          id={id}
          type="search"
          value={props.value}
          autoComplete="off"
          onChange={(event) => props.onChange(event.target.value)}
          className="ps-9"
        />
      </div>
    </div>
  );
}

/** A row of radio buttons that looks like a segmented control. */
export function SegmentedFilter<T extends string>(props: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col">
      <legend className="mb-1.5 text-[15px] font-medium text-ink">{props.legend}</legend>
      <div className="inline-flex flex-wrap self-start rounded-full bg-brand-tint p-1">
        {props.options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-muted',
              'hover:text-brand has-checked:bg-paper has-checked:text-brand has-checked:shadow-card',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-brand',
            )}
          >
            <input
              type="radio"
              name={props.name}
              value={option.value}
              checked={props.value === option.value}
              onChange={() => props.onChange(option.value)}
              className="sr-only"
            />
            {option.label}
            {option.count === undefined ? null : (
              <span className="text-sm font-normal opacity-80 tabular-nums">{option.count}</span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Table cell classes shared by the admin tables. */
export const tableHead = 'px-4 py-3 text-start font-semibold lg:px-5';
export const tableCell = 'px-4 py-3.5 lg:px-5';

export function DataTable({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[20px] border border-line/70 bg-paper shadow-card">
      <table className="w-full min-w-[44rem] border-collapse text-[15px]">{children}</table>
    </div>
  );
}

export function TableHead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="border-b border-line/70 bg-brand-tint/50 text-[13px] text-muted">
      <tr>{children}</tr>
    </thead>
  );
}
