export interface LibraryImage {
  publicId: string;
  url: string;
  inUse: boolean;
}

export type LibraryStatus = 'loading' | 'ready' | 'error';

export interface MediaLibraryState {
  images: LibraryImage[];
  status: LibraryStatus;
  hasMore: boolean;
  loadingMore: boolean;
  reload: () => void;
  loadMore: () => Promise<void>;
  /** Borra en Cloudinary y la saca de la grilla; si la API la rechaza, la deja y muestra el motivo. */
  remove: (publicId: string) => Promise<void>;
}
