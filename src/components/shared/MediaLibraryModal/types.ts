export interface MediaLibraryModalProps {
  isOpen: boolean;
  /** URL que el formulario tiene elegida (quizás sin guardar): no se deja borrar. */
  selectedImage: string;
  /** Imagen elegida: la URL original y su public id, como devuelve una subida nueva. */
  onSelect: (imageUrl: string, publicId: string) => void;
  onClose: () => void;
}
