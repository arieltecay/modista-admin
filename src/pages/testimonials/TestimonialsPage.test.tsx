import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteThroughDialog, stubNativeConfirm } from '@/test/confirmDeletion';

const testimonialService = vi.hoisted(() => ({ getAll: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() }));
vi.mock('@/services/testimonialService', () => ({ testimonialService }));
vi.mock('@/services/courses/coursesService', () => ({ getCourses: vi.fn().mockResolvedValue([]) }));
vi.mock('@/components/shared/GlobalModal', () => import('@/test/mocks/globalModal'));

import TestimonialsPage from './TestimonialsPage';

describe('TestimonialsPage delete', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks in the panel dialog before deleting a testimonial', async () => {
    const nativeConfirm = stubNativeConfirm();
    testimonialService.getAll.mockResolvedValue([{ _id: 'x1', name: 'Laura', description: 'Excelente', isActive: true, createdAt: '', updatedAt: '' }]);
    testimonialService.delete.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<TestimonialsPage />);

    await deleteThroughDialog(user, 'Eliminar testimonio de Laura', 'Eliminar testimonio', testimonialService.delete, nativeConfirm);

    expect(testimonialService.delete).toHaveBeenCalledWith('x1');
  });
});
