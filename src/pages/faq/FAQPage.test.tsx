import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteThroughDialog, stubNativeConfirm } from '@/test/confirmDeletion';

const faqService = vi.hoisted(() => ({ getAllFAQs: vi.fn(), createFAQ: vi.fn(), updateFAQ: vi.fn(), deleteFAQ: vi.fn() }));
vi.mock('@/services/faq/faqService', () => ({ faqService }));
vi.mock('@/components/shared/GlobalModal', () => import('@/test/mocks/globalModal'));

import FAQPage from './FAQPage';

describe('FAQPage delete', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks in the panel dialog before deleting a question', async () => {
    const nativeConfirm = stubNativeConfirm();
    faqService.getAllFAQs.mockResolvedValue([{ _id: 'f1', question: '¿Hay certificado?', answer: 'Sí', iconName: 'help', category: 'general', order: 1, status: 'active', createdAt: '' }]);
    faqService.deleteFAQ.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<FAQPage />);

    await deleteThroughDialog(user, 'Eliminar ¿Hay certificado?', 'Eliminar pregunta', faqService.deleteFAQ, nativeConfirm);

    expect(faqService.deleteFAQ).toHaveBeenCalledWith('f1');
  });
});
