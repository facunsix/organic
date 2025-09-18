import React, { useState } from 'react';
import { X, Mail, Lock, User, Leaf } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'login') {
        await login(formData.email, formData.password);
      } else {
        await signup(formData.email, formData.password, formData.name);
      }
      onClose();
      setFormData({ email: '', password: '', name: '' });
    } catch (error: any) {
      setError(error.message || 'Error en la autenticación');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-[var(--organic-primary-dark)]/80 to-[var(--organic-primary)]/60 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header with Gradient Background */}
          <div className="bg-gradient-to-r from-[var(--organic-primary)] to-[var(--organic-primary-dark)] p-8 text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
              <img 
                src="https://i.ibb.co/mVC9JMz1/Dise-o-sin-t-tulo-39.png" 
                alt="Organic Store Logo" 
                className="w-12 h-12 object-contain"
              />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {mode === 'login' ? 'Bienvenido de vuelta' : 'Únete a Organic Store'}
            </h2>
            <p className="text-white/80 text-sm">
              {mode === 'login' 
                ? 'Accede a tu cuenta para seguir comprando productos orgánicos' 
                : 'Crea tu cuenta y descubre la alimentación saludable'
              }
            </p>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="absolute top-4 right-4 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Form */}
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {mode === 'signup' && (
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[var(--organic-primary-dark)] font-medium">Nombre completo</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[var(--organic-primary)]" />
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="pl-12 h-12 bg-[var(--organic-accent)] border-[var(--organic-primary)]/30 rounded-xl focus:border-[var(--organic-primary)] transition-colors"
                      placeholder="Tu nombre completo"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-[var(--organic-primary-dark)] font-medium">Correo electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[var(--organic-primary)]" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-12 h-12 bg-[var(--organic-accent)] border-[var(--organic-primary)]/30 rounded-xl focus:border-[var(--organic-primary)] transition-colors"
                    placeholder="tu@email.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-[var(--organic-primary-dark)] font-medium">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-[var(--organic-primary)]" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-12 h-12 bg-[var(--organic-accent)] border-[var(--organic-primary)]/30 rounded-xl focus:border-[var(--organic-primary)] transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {error && (
                <motion.div
                  className="p-4 bg-red-50 border border-red-200 rounded-xl"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="text-sm text-red-600">{error}</p>
                </motion.div>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-[var(--organic-primary)] to-[var(--organic-primary-dark)] hover:from-[var(--organic-primary-dark)] hover:to-[var(--organic-primary)] text-white rounded-xl font-medium transition-all duration-300 shadow-lg"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Procesando...</span>
                  </div>
                ) : (
                  mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'
                )}
              </Button>
            </form>

            {/* Switch Mode */}
            <div className="mt-8 text-center">
              <p className="text-gray-600">
                {mode === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
              </p>
              <Button
                variant="ghost"
                onClick={() => {
                  setMode(mode === 'login' ? 'signup' : 'login');
                  setError('');
                  setFormData({ email: '', password: '', name: '' });
                }}
                className="text-[var(--organic-primary)] hover:text-[var(--organic-primary-dark)] hover:bg-[var(--organic-accent)] font-medium mt-2"
              >
                {mode === 'login' ? 'Crear cuenta nueva' : 'Iniciar sesión'}
              </Button>
            </div>

            {/* Admin Info */}
            <div className="mt-6 p-4 bg-gradient-to-r from-[var(--organic-accent)] to-[var(--organic-secondary)]/30 rounded-xl border border-[var(--organic-primary)]/20">
              <p className="text-xs text-[var(--organic-primary-dark)] text-center">
                <strong>🔑 Acceso Demo Admin:</strong><br />
                admin@gmail.com / admin123
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}