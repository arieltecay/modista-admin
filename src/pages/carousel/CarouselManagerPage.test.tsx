import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteThroughDialog, stubNativeConfirm } from '@/test/confirmDeletion';

const carouselService = vi.hoisted(() => ({ getAllSlides: vi.fn(), createSlide: vi.fn(), updateSlide: vi.fn(), deleteSlide: vi.fn(), reorderSlides: vi.fn() }));
vi.mock('@/services/carouselService', () => ({ carouselService }));
vi.mock('@/services/courses/coursesService', () => ({ getCourses: vi.fn().mockResolvedValue([]) }));
vi.mock('@/components/shared/GlobalModal', () => import('@/test/mocks/globalModal'));

import CarouselManagerPage from './CarouselManagerPage';

describe('CarouselManagerPage delete', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks in the panel dialog before deleting a slide', async () => {
    const nativeConfirm = stubNativeConfirm();
    carouselService.getAllSlides.mockResolvedValue([{ _id: 's1', title: 'Promo verano', imageUrl: '', imagePublicId: '', link: '/cursos', buttonText: 'Ver', order: 0, isActive: true, createdAt: '', updatedAt: '' }]);
    carouselService.deleteSlide.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<CarouselManagerPage />);

    await deleteThroughDialog(user, 'Eliminar Promo verano', 'Eliminar slide', carouselService.deleteSlide, nativeConfirm);

    expect(carouselService.deleteSlide).toHaveBeenCalledWith('s1');
  });
});
