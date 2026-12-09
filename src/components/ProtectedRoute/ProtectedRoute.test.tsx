import { render, screen } from '@testing-library/react';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({ current: { isAuthenticated: true, loading: false, user: { role: 'user' } } }));
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth.current }));

import ProtectedRoute from '.';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>Pantalla de login</p>} />
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="dashboard" element={<p>Panel</p>} />
        </Route>
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </MemoryRouter>
  );

describe('ProtectedRoute', () => {
  it('sends a signed-in user without the role to the login, not into a redirect loop', () => {
    auth.current = { isAuthenticated: true, loading: false, user: { role: 'user' } };
    renderAt('/');
    expect(screen.getByText('Pantalla de login')).toBeTruthy();
  });

  it('lets an admin in', () => {
    auth.current = { isAuthenticated: true, loading: false, user: { role: 'admin' } };
    renderAt('/admin/dashboard');
    expect(screen.getByText('Panel')).toBeTruthy();
  });
});
