import type { ListPagerProps } from './types';

/** "Anteriores / Siguientes" for a list; hidden when everything fits in one page. */
export const ListPager = ({ page, total, pageSize, onChange }: ListPagerProps) => {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;

  return (
    <nav aria-label="Páginas" className="flex items-center justify-between text-sm">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className="rounded-lg px-3 py-1.5 ring-1 ring-slate-300 disabled:opacity-40">
        Anteriores
      </button>
      <span className="text-slate-500">{`Página ${page} de ${pages}`}</span>
      <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)} className="rounded-lg px-3 py-1.5 ring-1 ring-slate-300 disabled:opacity-40">
        Siguientes
      </button>
    </nav>
  );
};
