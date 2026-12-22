import type { MediaLibraryItemProps } from './types';

/** Miniatura liviana: Cloudinary recorta y comprime, la grilla no baja la imagen original. */
const thumbnailUrl = (url: string) => url.replace('/image/upload/', '/image/upload/w_300,h_300,c_fill,f_auto,q_auto/');

export const MediaLibraryItem = ({ publicId, url, inUse, isSelected, onSelect, onDelete }: MediaLibraryItemProps) => {
  const badge = isSelected ? 'En este formulario' : inUse ? 'En uso' : null;
  return (
  <li aria-label={publicId} className="overflow-hidden rounded-2xl border border-gray-100 bg-gray-50">
    <div className="relative aspect-square">
      <img src={thumbnailUrl(url)} alt="" loading="lazy" className="h-full w-full object-cover" />
      {badge && (
        <span className="absolute left-2 top-2 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
          {badge}
        </span>
      )}
    </div>
    <p className="truncate px-2 pt-2 text-[11px] text-gray-500" title={publicId}>
      {publicId.split('/').pop()}
    </p>
    <div className="flex gap-2 p-2">
      <button type="button" onClick={onSelect} className="flex-1 rounded-xl bg-indigo-600 py-1.5 text-xs font-bold text-white hover:bg-indigo-700">
        Elegir
      </button>
      <button
        type="button"
        onClick={onDelete}
        disabled={badge !== null}
        title={badge ? 'Está en uso: no se puede borrar' : undefined}
        className="rounded-xl border border-gray-200 bg-white px-2 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-white"
      >
        Borrar
      </button>
    </div>
  </li>
  );
};
