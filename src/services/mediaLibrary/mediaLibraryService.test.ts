import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ get: vi.fn(), delete: vi.fn() }));
vi.mock('../config/apiClient', () => ({ apiClient: api }));

import { deleteMedia, listMedia } from './mediaLibraryService';

describe('mediaLibraryService', () => {
  beforeEach(() => {
    api.get.mockReset().mockResolvedValue({ items: [], nextCursor: null });
    api.delete.mockReset().mockResolvedValue({ success: true });
  });

  it('lists the first page without a cursor and the next one with it', async () => {
    await listMedia();
    await listMedia('next-1');

    expect(api.get).toHaveBeenNthCalledWith(1, '/media', { params: {} });
    expect(api.get).toHaveBeenNthCalledWith(2, '/media', { params: { cursor: 'next-1' } });
  });

  it('deletes by public id as a query param, so spaces and slashes are encoded', async () => {
    await deleteMedia('modista_app/foto con espacios');

    expect(api.delete).toHaveBeenCalledWith('/media', { params: { publicId: 'modista_app/foto con espacios' } });
  });
});
