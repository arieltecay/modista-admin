/** Una imagen de la biblioteca de Cloudinary, como la devuelve `GET /api/media`. */
export interface MediaImage {
  publicId: string;
  url: string;
  width: number;
  height: number;
  createdAt: string;
  /** La usa un curso, el carrusel, un usuario o la web: la API no deja borrarla. */
  inUse: boolean;
}

export interface MediaPage {
  items: MediaImage[];
  nextCursor: string | null;
}
