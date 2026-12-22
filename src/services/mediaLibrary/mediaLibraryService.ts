import { apiClient } from '../config/apiClient';
import type { MediaPage } from './types';

/** GET /api/media — imágenes de Cloudinary, de la más nueva a la más vieja; `cursor` pide la página siguiente. */
export const listMedia = (cursor?: string): Promise<MediaPage> =>
  apiClient.get('/media', { params: cursor ? { cursor } : {} });

/** DELETE /api/media — la API responde 409 si la imagen está en uso. */
export const deleteMedia = async (publicId: string): Promise<void> => {
  await apiClient.delete('/media', { params: { publicId } });
};
