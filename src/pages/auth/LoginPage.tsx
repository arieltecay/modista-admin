import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthForm from './components/AuthForm';
import { loginUser } from '@/services/auth/authService';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';
import type { LoginCredentials } from './types';

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (credentials: LoginCredentials) => {
    setLoading(true);
    setError(null);
    try {
      const response = await loginUser(credentials);
      // Only an admin session is kept: a stored non-admin session sends every visit back to the login.
      if (response.user.role !== 'admin') {
        setError('No tienes permisos de administrador');
        return;
      }
      login(response.token, response.user);
      toast.success('¡Inicio de sesión exitoso!');
      navigate('/admin/dashboard');
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <AuthForm
        mode="login"
        onSubmit={handleLogin}
        loading={loading}
        error={error}
      />
    </div>
  );
};

export default LoginPage;
