export interface MediaLibraryItemProps {
  publicId: string;
  url: string;
  inUse: boolean;
  /** Es la imagen elegida en el formulario abierto, aunque todavía no se guardó. */
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}
