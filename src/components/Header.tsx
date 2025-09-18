import React, { useState } from 'react';
import { ShoppingCart, User, Menu, X, LogOut, Shield, Instagram, MessageCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { AuthModal } from './AuthModal';
import { Cart } from './Cart';
import { motion } from 'motion/react';

interface HeaderProps {
  cartItemsCount: number;
  onCategoryChange: (category: string) => void;
  activeCategory: string;
  onShowAdminPanel: () => void;
}

const categories = [
  { id: 'all', name: 'Todos' },
  { id: 'frutos_secos', name: 'Frutos Secos' },
  { id: 'aceites', name: 'Aceites' },
  { id: 'galletitas', name: 'Galletitas' },
  { id: 'semillas', name: 'Semillas' },
  { id: 'varios', name: 'Varios' }
];

export function Header({ cartItemsCount, onCategoryChange, activeCategory, onShowAdminPanel }: HeaderProps) {
  const { user, logout, isAdmin } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleWhatsAppContact = () => {
    window.open('https://wa.me/5493764888611?text=Hola! Me interesa conocer más sobre sus productos orgánicos', '_blank');
  };

  const handleInstagramContact = () => {
    window.open('https://www.instagram.com/organicstore.arg/', '_blank');
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[var(--organic-primary)] border-b border-[var(--organic-primary-dark)]">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <motion.div 
              className="flex items-center space-x-2 sm:space-x-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center overflow-hidden bg-white">
                <img 
                  src="https://i.ibb.co/mVC9JMz1/Dise-o-sin-t-tulo-39.png" 
                  alt="Organic Store Logo" 
                  className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                />
              </div>
              <div className="hidden xs:block sm:block">
                <h1 className="text-lg sm:text-xl font-bold text-white">Organic Store</h1>
                <p className="text-xs sm:text-sm text-white/80 hidden sm:block">Alimenta tu bienestar</p>
                <p className="text-xs text-white/80 sm:hidden">Tu bienestar</p>
              </div>
            </motion.div>

            {/* Navegación Desktop */}
            <nav className="hidden lg:flex items-center space-x-4">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => onCategoryChange(category.id)}
                  className={`px-3 py-2 rounded-full transition-all duration-300 ${
                    activeCategory === category.id
                      ? 'bg-white text-[var(--organic-primary)] shadow-lg'
                      : 'text-white hover:bg-white/20'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </nav>

            {/* Acciones */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Carrito */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCart(true)}
                className="relative text-white hover:bg-white/20 h-9 w-9 sm:h-10 sm:w-10 p-0"
              >
                <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
                {cartItemsCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center p-0 bg-white text-[var(--organic-primary)] text-xs">
                    {cartItemsCount}
                  </Badge>
                )}
              </Button>

              {/* Usuario */}
              {user ? (
                <div className="flex items-center space-x-1 sm:space-x-2">
                  {isAdmin && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onShowAdminPanel}
                      className="text-white hover:bg-white/20 h-9 px-2 sm:h-10 sm:px-3"
                    >
                      <Shield className="h-4 w-4 sm:mr-1" />
                      <span className="hidden sm:inline">Admin</span>
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    className="text-white hover:bg-white/20 h-9 w-9 sm:h-10 sm:w-auto sm:px-3 p-0 sm:p-2"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAuthModal(true)}
                  className="text-white hover:bg-white/20 h-9 px-2 sm:h-10 sm:px-3"
                >
                  <User className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Ingresar</span>
                </Button>
              )}

              {/* Menú móvil */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="lg:hidden text-white hover:bg-white/20 h-9 w-9 sm:h-10 sm:w-10 p-0"
              >
                {showMobileMenu ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
              </Button>
            </div>
          </div>

          {/* Navegación móvil */}
          {showMobileMenu && (
            <motion.nav 
              className="lg:hidden mt-4 pt-4 border-t border-white/30"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid grid-cols-2 gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => {
                      onCategoryChange(category.id);
                      setShowMobileMenu(false);
                    }}
                    className={`px-3 py-2 rounded-lg text-sm transition-all ${
                      activeCategory === category.id
                        ? 'bg-white text-[var(--organic-primary)]'
                        : 'text-white hover:bg-white/20'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </motion.nav>
          )}
        </div>
      </header>

      {/* Modales */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
      
      <Cart 
        isOpen={showCart} 
        onClose={() => setShowCart(false)} 
      />
    </>
  );
}