import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const service = vi.hoisted(() => ({ listMedia: vi.fn(), deleteMedia: vi.fn() }));
vi.mock('@/services/mediaLibrary/mediaLibraryService', () => service);
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: toastMock }));

import { MediaLibraryModal } from '.';

const image = (name: string, inUse = false) => ({
  publicId: `modista_app/${name}`,
  url: `https://res.cloudinary.com/demo/image/upload/v1/modista_app/${name}.jpg`,
  width: 800,
  height: 1000,
  createdAt: '2026-12-01T10:00:00Z',
  inUse,
});

const renderModal = (selectedImage = '') => {
  const onSelect = vi.fn();
  const onClose = vi.fn();
  render(<MediaLibraryModal isOpen selectedImage={selectedImage} onSelect={onSelect} onClose={onClose} />);
  return { onSelect, onClose };
};

const card = (name: string) => screen.getByRole('listitem', { name: `modista_app/${name}` });

describe('MediaLibraryModal', () => {
  beforeEach(() => {
    service.listMedia.mockReset().mockResolvedValue({ items: [image('batas', true), image('libre')], nextCursor: null });
    service.deleteMedia.mockReset().mockResolvedValue(undefined);
    toastMock.success.mockReset();
    toastMock.error.mockReset();
  });

  it('shows the images and returns the chosen one with its public id', async () => {
    const { onSelect, onClose } = renderModal();

    await userEvent.click(await within(await screen.findByRole('listitem', { name: 'modista_app/libre' })).findByRole('button', { name: 'Elegir' }));

    expect(onSelect).toHaveBeenCalledWith(image('libre').url, 'modista_app/libre');
    expect(onClose).toHaveBeenCalled();
  });

  it('marks images in use and does not let them be deleted', async () => {
    renderModal();

    await screen.findByRole('listitem', { name: 'modista_app/batas' });
    expect(within(card('batas')).getByText('En uso')).toBeInTheDocument();
    expect(within(card('batas')).getByRole('button', { name: 'Borrar' })).toBeDisabled();
    expect(within(card('libre')).getByRole('button', { name: 'Borrar' })).toBeEnabled();
  });

  it('does not let the image chosen in the open form be deleted, even before saving', async () => {
    renderModal(image('libre').url);

    await screen.findByRole('listitem', { name: 'modista_app/libre' });
    expect(within(card('libre')).getByText('En este formulario')).toBeInTheDocument();
    expect(within(card('libre')).getByRole('button', { name: 'Borrar' })).toBeDisabled();
  });

  it('loads the next page with the cursor and appends it', async () => {
    service.listMedia
      .mockResolvedValueOnce({ items: [image('uno')], nextCursor: 'next-1' })
      .mockResolvedValueOnce({ items: [image('dos')], nextCursor: null });
    renderModal();

    await userEvent.click(await screen.findByRole('button', { name: 'Cargar más' }));

    expect(await screen.findByRole('listitem', { name: 'modista_app/dos' })).toBeInTheDocument();
    expect(card('uno')).toBeInTheDocument();
    expect(service.listMedia).toHaveBeenLastCalledWith('next-1');
    expect(screen.queryByRole('button', { name: 'Cargar más' })).not.toBeInTheDocument();
  });

  it('deletes an unused image only after confirming, and removes it from the grid', async () => {
    renderModal();

    await userEvent.click(within(await screen.findByRole('listitem', { name: 'modista_app/libre' })).getByRole('button', { name: 'Borrar' }));
    expect(service.deleteMedia).not.toHaveBeenCalled();
    await userEvent.click(await screen.findByRole('button', { name: 'Borrar imagen' }));

    expect(service.deleteMedia).toHaveBeenCalledWith('modista_app/libre');
    await waitFor(() => expect(screen.queryByRole('listitem', { name: 'modista_app/libre' })).not.toBeInTheDocument());
  });

  it('keeps the image and shows the API reason when the delete fails', async () => {
    service.deleteMedia.mockRejectedValue(new Error('La imagen está en uso en un curso, el carrusel o un usuario.'));
    renderModal();

    await userEvent.click(within(await screen.findByRole('listitem', { name: 'modista_app/libre' })).getByRole('button', { name: 'Borrar' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Borrar imagen' }));

    await waitFor(() => expect(toastMock.error).toHaveBeenCalledWith('La imagen está en uso en un curso, el carrusel o un usuario.'));
    expect(card('libre')).toBeInTheDocument();
  });

  it('shows an error with a retry when the list fails', async () => {
    service.listMedia.mockRejectedValueOnce(new Error('boom'));
    renderModal();

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByRole('listitem', { name: 'modista_app/libre' })).toBeInTheDocument();
  });
});
