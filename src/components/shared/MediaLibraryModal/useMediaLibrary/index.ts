import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { deleteMedia, listMedia } from '@/services/mediaLibrary/mediaLibraryService';
import type { LibraryImage, LibraryStatus, MediaLibraryState } from './types';

const errorMessage = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback);

/** Carga la biblioteca cada vez que se abre, así "En uso" refleja lo último guardado. */
export const useMediaLibrary = (isOpen: boolean): MediaLibraryState => {
  const [images, setImages] = useState<LibraryImage[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [status, setStatus] = useState<LibraryStatus>('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  // Cada recarga invalida las respuestas anteriores (otra recarga o un "Cargar más" en vuelo).
  const generation = useRef(0);

  const reload = useCallback(() => {
    const current = ++generation.current;
    setStatus('loading');
    setLoadingMore(false);
    listMedia()
      .then(page => {
        if (current !== generation.current) return;
        setImages(page.items);
        setCursor(page.nextCursor);
        setStatus('ready');
      })
      .catch(() => {
        if (current === generation.current) setStatus('error');
      });
  }, []);

  useEffect(() => {
    if (isOpen) reload();
  }, [isOpen, reload]);

  const loadMore = async () => {
    if (!cursor) return;
    const current = generation.current;
    setLoadingMore(true);
    try {
      const page = await listMedia(cursor);
      if (current !== generation.current) return;
      setImages(shown => {
        const known = new Set(shown.map(item => item.publicId));
        return [...shown, ...page.items.filter(item => !known.has(item.publicId))];
      });
      setCursor(page.nextCursor);
    } catch (error) {
      if (current === generation.current) toast.error(errorMessage(error, 'No se pudieron cargar más imágenes'));
    } finally {
      if (current === generation.current) setLoadingMore(false);
    }
  };

  const remove = async (publicId: string) => {
    try {
      await deleteMedia(publicId);
      setImages(current => current.filter(item => item.publicId !== publicId));
      toast.success('Imagen borrada de Cloudinary');
    } catch (error) {
      toast.error(errorMessage(error, 'No se pudo borrar la imagen'));
    }
  };

  return { images, status, hasMore: cursor !== null, loadingMore, reload, loadMore, remove };
};
