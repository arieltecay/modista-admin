import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./TestimonialsPage', () => ({ default: () => <p>Lista de testimonios</p> }));
vi.mock('./tabs/ReviewsTab', () => ({ default: () => <p>Moderación de comentarios</p> }));
vi.mock('./tabs/RequestsTab', () => ({ default: () => <p>Envíos de pedidos</p> }));

import TestimonialsSectionPage from './TestimonialsSectionPage';

describe('TestimonialsSectionPage', () => {
  it('opens on the comments and keeps testimonials and emails in their own tabs', async () => {
    const user = userEvent.setup();
    render(<TestimonialsSectionPage />);

    expect(screen.getByRole('tab', { name: /Comentarios/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Moderación de comentarios')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Envíos de mails/ }));
    expect(screen.getByText('Envíos de pedidos')).toBeInTheDocument();
    expect(screen.queryByText('Moderación de comentarios')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Testimonios destacados/ }));
    expect(screen.getByText('Lista de testimonios')).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Secciones de testimonios' })).toBeInTheDocument();
  });
});
