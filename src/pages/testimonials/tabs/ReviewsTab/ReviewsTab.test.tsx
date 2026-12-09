import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const service = vi.hoisted(() => ({ listReviews: vi.fn(), moderateReview: vi.fn() }));
vi.mock('@/services/reviews/reviewService', () => service);
const testimonialService = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock('@/services/testimonialService', () => ({ testimonialService }));
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: toastMock, toast: toastMock }));

import ReviewsTab from '.';

const review = (overrides: Record<string, unknown> = {}) => ({
  id: 'r1',
  rating: 4,
  comment: 'Aprendí a tomar medidas, excelente.',
  displayName: 'Lucía P.',
  avatarId: 'avatar-03',
  courseId: 'c1',
  courseTitle: 'Curso Online de Modista',
  buyerName: 'Lucía Pérez',
  email: 'lucia@example.com',
  status: 'pending',
  flags: [],
  createdAt: '2026-12-08T15:00:00.000Z',
  adminReply: null,
  moderatedBy: null,
  moderatedAt: null,
  ...overrides,
});
const page = (items: unknown[], counts = { pending: items.length, approved: 0, rejected: 0 }) => ({ items, total: items.length, counts, page: 1, limit: 20 });

describe('ReviewsTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    service.listReviews.mockResolvedValue(page([review()]));
    service.moderateReview.mockResolvedValue({});
    testimonialService.create.mockResolvedValue({});
  });

  it('shows the pending reviews with who wrote them and the counts of each state', async () => {
    service.listReviews.mockResolvedValue(page([review({ flags: ['profanity', 'link'] })], { pending: 1, approved: 7, rejected: 2 }));
    render(<ReviewsTab />);

    const card = await screen.findByRole('article', { name: /Lucía P\./ });
    expect(within(card).getByLabelText('4 de 5 estrellas')).toBeInTheDocument();
    expect(within(card).getByText('Aprendí a tomar medidas, excelente.')).toBeInTheDocument();
    expect(within(card).getByText(/Lucía Pérez · lucia@example.com/)).toBeInTheDocument();
    expect(within(card).getByText('Curso Online de Modista')).toBeInTheDocument();
    expect(within(card).getByText('Posible insulto')).toBeInTheDocument();
    expect(within(card).getByText('Tiene un link')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pendientes (1)' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Aprobadas (7)' })).toBeInTheDocument();
    expect(service.listReviews).toHaveBeenCalledWith({ status: 'pending', page: 1, limit: 20 });
  });

  it('approves and rejects, then reloads the list', async () => {
    const user = userEvent.setup();
    render(<ReviewsTab />);

    await user.click(await screen.findByRole('button', { name: 'Aprobar reseña de Lucía P.' }));
    expect(service.moderateReview).toHaveBeenCalledWith('r1', { status: 'approved' });
    await waitFor(() => expect(service.listReviews).toHaveBeenCalledTimes(2));

    await user.click(await screen.findByRole('button', { name: 'Rechazar reseña de Lucía P.' }));
    expect(service.moderateReview).toHaveBeenLastCalledWith('r1', { status: 'rejected' });
    expect(toastMock.success).toHaveBeenCalled();
  });

  it('switches to approved reviews', async () => {
    const user = userEvent.setup();
    render(<ReviewsTab />);
    await screen.findByRole('article');

    await user.click(screen.getByRole('button', { name: /Aprobadas/ }));
    await waitFor(() => expect(service.listReviews).toHaveBeenLastCalledWith({ status: 'approved', page: 1, limit: 20 }));
  });

  it('writes and removes the public reply', async () => {
    service.listReviews.mockResolvedValue(page([review({ status: 'approved' })]));
    const user = userEvent.setup();
    render(<ReviewsTab />);

    await user.click(await screen.findByRole('button', { name: 'Responder a Lucía P.' }));
    await user.type(screen.getByLabelText('Respuesta pública'), '¡Gracias, Lucía!');
    // After saving, the list reloads with the reply.
    service.listReviews.mockResolvedValue(page([review({ status: 'approved', adminReply: '¡Gracias, Lucía!' })]));
    await user.click(screen.getByRole('button', { name: 'Guardar respuesta' }));
    expect(service.moderateReview).toHaveBeenCalledWith('r1', { adminReply: '¡Gracias, Lucía!' });

    await user.click(await screen.findByRole('button', { name: 'Quitar respuesta a Lucía P.' }));
    expect(service.moderateReview).toHaveBeenLastCalledWith('r1', { adminReply: null });
  });

  it('features an approved review as a testimonial for the course landing', async () => {
    service.listReviews.mockResolvedValue(page([review({ status: 'approved' })]));
    const user = userEvent.setup();
    render(<ReviewsTab />);

    await user.click(await screen.findByRole('button', { name: 'Destacar reseña de Lucía P. como testimonio' }));

    expect(testimonialService.create).toHaveBeenCalledWith({
      name: 'Lucía P.',
      description: 'Aprendí a tomar medidas, excelente.',
      role: 'Alumna verificada',
      avatarUrl: 'https://modista-app.com/avatars/avatar-03.svg',
      courseId: 'c1',
      order: 0,
      isActive: true,
    });
  });

  it('shows the error and retries', async () => {
    service.listReviews.mockRejectedValueOnce(new Error('Sin conexión'));
    const user = userEvent.setup();
    render(<ReviewsTab />);

    expect(await screen.findByText('Sin conexión')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('article')).toBeInTheDocument();
  });

  it('says so when there is nothing to moderate', async () => {
    service.listReviews.mockResolvedValue(page([]));
    render(<ReviewsTab />);
    expect(await screen.findByText('No hay reseñas en este estado.')).toBeInTheDocument();
  });

  it('goes back a page when moderating empties the last one', async () => {
    let approved = false;
    service.listReviews.mockImplementation(({ page: pageNumber }: { page: number }) =>
      Promise.resolve(
        pageNumber === 1
          ? { ...page([review()]), total: approved ? 20 : 21 }
          : { ...page(approved ? [] : [review({ id: 'r2', displayName: 'Marta S.' })]), total: approved ? 20 : 21, page: 2 }
      )
    );
    service.moderateReview.mockImplementation(() => {
      approved = true;
      return Promise.resolve({});
    });
    const user = userEvent.setup();
    render(<ReviewsTab />);

    await user.click(await screen.findByRole('button', { name: 'Siguientes' }));
    await user.click(await screen.findByRole('button', { name: 'Aprobar reseña de Marta S.' }));

    await waitFor(() => expect(service.listReviews).toHaveBeenLastCalledWith({ status: 'pending', page: 1, limit: 20 }));
    expect(await screen.findByRole('article', { name: /Lucía P\./ })).toBeInTheDocument();
  });

  it('keeps the reply open with its text when saving fails', async () => {
    service.moderateReview.mockRejectedValue(new Error('No se pudo guardar la respuesta'));
    const user = userEvent.setup();
    render(<ReviewsTab />);

    await user.click(await screen.findByRole('button', { name: 'Responder a Lucía P.' }));
    await user.type(screen.getByLabelText('Respuesta pública'), 'Gracias');
    await user.click(screen.getByRole('button', { name: 'Guardar respuesta' }));

    await waitFor(() => expect(toastMock.error).toHaveBeenCalledWith('No se pudo guardar la respuesta'));
    expect(screen.getByLabelText('Respuesta pública')).toHaveValue('Gracias');
  });

  it('features a review only once', async () => {
    service.listReviews.mockResolvedValue(page([review({ status: 'approved' })]));
    const user = userEvent.setup();
    render(<ReviewsTab />);

    await user.click(await screen.findByRole('button', { name: 'Destacar reseña de Lucía P. como testimonio' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Destacar reseña de Lucía P. como testimonio' })).toBeDisabled());
    expect(screen.getByText('Ya destacada')).toBeInTheDocument();
    expect(testimonialService.create).toHaveBeenCalledTimes(1);
  });
});
