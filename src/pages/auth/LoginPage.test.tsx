import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ loginUser: vi.fn(), login: vi.fn() }));
vi.mock('@/services/auth/authService', () => ({ loginUser: mocks.loginUser }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ login: mocks.login }) }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn() } }));

import LoginPage from './LoginPage';

describe('LoginPage', () => {
  it('does not keep the session of a user who is not an admin', async () => {
    mocks.loginUser.mockResolvedValue({ token: 't', user: { role: 'user' } });
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('tu@email.com'), 'ana@example.com');
    await user.type(screen.getByPlaceholderText('Tu contraseña'), 'secreto123');
    await user.click(screen.getByRole('button', { name: /iniciar|ingresar|entrar/i }));

    expect(await screen.findByText('No tienes permisos de administrador')).toBeTruthy();
    expect(mocks.login).not.toHaveBeenCalled();
  });
});
