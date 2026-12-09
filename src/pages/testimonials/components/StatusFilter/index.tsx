import type { StatusFilterProps } from './types';

/** Toggle buttons for a list state ("Pendientes (3)"). */
export const StatusFilter = <T extends string>({ options, active, onChange, label }: StatusFilterProps<T>) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {options.map((option) => (
      <button
        key={option.id}
        type="button"
        aria-pressed={option.id === active}
        onClick={() => onChange(option.id)}
        className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
          option.id === active ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
        }`}
      >
        {option.count === undefined ? option.label : `${option.label} (${option.count})`}
      </button>
    ))}
  </div>
);
