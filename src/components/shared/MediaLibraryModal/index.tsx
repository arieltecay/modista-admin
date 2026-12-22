import { ConfirmDialog } from '../ConfirmDialog';
import GlobalModal from '../GlobalModal';
import { useConfirmAction } from '@/hooks/useConfirmAction';
import { MediaLibraryItem } from './MediaLibraryItem';
import type { MediaLibraryModalProps } from './types';
import { useMediaLibrary } from './useMediaLibrary';

/** Biblioteca de imágenes ya subidas a Cloudinary: elegir una para el formulario o borrar las que no se usan. */
export const MediaLibraryModal = ({ isOpen, selectedImage, onSelect, onClose }: MediaLibraryModalProps) => {
  const library = useMediaLibrary(isOpen);
  const confirmDelete = useConfirmAction<string>(library.remove);

  const choose = (url: string, publicId: string) => {
    onSelect(url, publicId);
    onClose();
  };

  return (
    <GlobalModal isOpen={isOpen} onClose={onClose} title="Biblioteca de imágenes" size="2xl">
      {library.status === 'loading' && <p className="py-10 text-center text-sm text-gray-500">Cargando imágenes…</p>}
      {library.status === 'error' && (
        <div className="py-10 text-center text-sm text-gray-600">
          <p>No se pudo cargar la biblioteca.</p>
          <button type="button" onClick={library.reload} className="mt-3 font-bold text-indigo-600 hover:underline">
            Reintentar
          </button>
        </div>
      )}
      {library.status === 'ready' && library.images.length === 0 && (
        <p className="py-10 text-center text-sm text-gray-500">Todavía no hay imágenes subidas.</p>
      )}
      {library.status === 'ready' && library.images.length > 0 && (
        <div className="max-h-[60vh] overflow-y-auto custom-scrollbar pr-1">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {library.images.map(item => (
              <MediaLibraryItem
                key={item.publicId}
                publicId={item.publicId}
                url={item.url}
                inUse={item.inUse}
                isSelected={item.url === selectedImage}
                onSelect={() => choose(item.url, item.publicId)}
                onDelete={() => confirmDelete.request(item.publicId)}
              />
            ))}
          </ul>
          {library.hasMore && (
            <button
              type="button"
              onClick={library.loadMore}
              disabled={library.loadingMore}
              className="mt-4 w-full rounded-xl border border-gray-200 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              {library.loadingMore ? 'Cargando…' : 'Cargar más'}
            </button>
          )}
        </div>
      )}
      <ConfirmDialog
        isOpen={confirmDelete.isOpen}
        title="Borrar imagen"
        message="Se borra de Cloudinary para siempre y no se puede deshacer. Solo se permite si ningún curso, slide ni la web la usa."
        confirmLabel="Borrar imagen"
        busy={confirmDelete.busy}
        onConfirm={confirmDelete.onConfirm}
        onClose={confirmDelete.onClose}
      />
    </GlobalModal>
  );
};
