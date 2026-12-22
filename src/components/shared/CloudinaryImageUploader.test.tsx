import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ post: vi.fn(), delete: vi.fn() }));
vi.mock('@/services/config/apiClient', () => ({ apiClient: api }));
const library = vi.hoisted(() => ({ listMedia: vi.fn(), deleteMedia: vi.fn() }));
vi.mock('@/services/mediaLibrary/mediaLibraryService', () => library);
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

import CloudinaryImageUploader from './CloudinaryImageUploader';

const STORED = {
  publicId: 'modista_app/batas',
  url: 'https://res.cloudinary.com/demo/image/upload/v1/modista_app/batas.jpg',
  width: 800,
  height: 1000,
  createdAt: '2026-12-01T10:00:00Z',
  inUse: true,
};

describe('CloudinaryImageUploader', () => {
  beforeEach(() => {
    api.post.mockReset();
    api.delete.mockReset();
    library.listMedia.mockReset().mockResolvedValue({ items: [STORED], nextCursor: null });
    library.deleteMedia.mockReset();
  });

  it('picks an image already in Cloudinary without uploading it again', async () => {
    const onImageSelect = vi.fn();
    render(<CloudinaryImageUploader selectedImage="" onImageSelect={onImageSelect} />);

    await userEvent.click(screen.getByRole('button', { name: 'Elegir de la biblioteca' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Elegir' }));

    expect(onImageSelect).toHaveBeenCalledWith(STORED.url, STORED.publicId);
    expect(api.post).not.toHaveBeenCalled();
  });

  it('"Quitar" only clears the form: the image stays in Cloudinary because another course may use it', async () => {
    const onImageSelect = vi.fn();
    render(<CloudinaryImageUploader selectedImage={STORED.url} onImageSelect={onImageSelect} />);

    await userEvent.click(screen.getByRole('button', { name: 'Quitar imagen' }));

    expect(onImageSelect).toHaveBeenCalledWith('', '');
    expect(api.delete).not.toHaveBeenCalled();
    expect(library.deleteMedia).not.toHaveBeenCalled();
  });

  it('never submits the surrounding form from its buttons', async () => {
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    render(
      <form onSubmit={e => onSubmit(e.nativeEvent as SubmitEvent)}>
        <CloudinaryImageUploader selectedImage={STORED.url} onImageSelect={vi.fn()} />
      </form>,
    );

    await userEvent.click(screen.getByRole('button', { name: /Adaptar Tamaño/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Quitar imagen' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
