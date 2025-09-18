import React, { useState, useEffect } from 'react';
import { Toaster } from './components/ui/sonner';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Header } from './components/Header';
import { ProductCatalog } from './components/ProductCatalog';
import { StoreMap } from './components/StoreMap';
import { AdminPanel } from './components/AdminPanel';
import { motion } from 'motion/react';
import { Leaf, Heart, Award, Truck } from 'lucide-react';
import { projectId } from './utils/supabase/info';

function AppContent() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartItemsCount, setCartItemsCount] = useState(0);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const { user, token, loading } = useAuth();

  useEffect(() => {
    if (user && token) {
      fetchCartCount();
    } else {
      setCartItemsCount(0);
    }
  }, [user, token]);

  const fetchCartCount = async () => {
    if (!token) return;

    try {
      // Usar URL fallback si projectId no está disponible
      const baseUrl = projectId === 'demo-project' 
        ? 'http://localhost:8000/functions/v1/make-server-a5d98d2d'
        : `https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d`;

      const response = await fetch(`${baseUrl}/cart`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const items = data.cart?.items || [];
        const count = items.reduce((sum: number, item: any) => sum + item.quantity, 0);
        setCartItemsCount(count);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
      // En modo demo, usar contador simulado
      if (projectId === 'demo-project' || token === 'demo-token') {
        setCartItemsCount(2); // Simular algunos items en el carrito
      }
    }
  };

  const handleCartUpdate = () => {
    fetchCartCount();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-[var(--organic-primary)] rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse">
            <Leaf className="h-8 w-8 text-white" />
          </div>
          <p className="text-muted-foreground">Cargando Organic Store...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        cartItemsCount={cartItemsCount}
        onCategoryChange={setActiveCategory}
        activeCategory={activeCategory}
        onShowAdminPanel={() => setShowAdminPanel(true)}
      />

      <main>
        {/* Hero Section */}
        <section className="relative py-20 px-4 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--organic-primary)]/10 to-[var(--organic-secondary)]/5"></div>
          
          <div className="container mx-auto max-w-6xl relative z-10">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex justify-center mb-8">
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-2xl">
                  <img 
                    src="https://i.ibb.co/mVC9JMz1/Dise-o-sin-t-tulo-39.png" 
                    alt="Organic Store Logo" 
                    className="w-24 h-24 object-contain"
                  />
                </div>
              </div>
              
              <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
                Organic Store
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground mb-8">
                🌿 Alimenta tu bienestar con productos 100% orgánicos
              </p>
              
              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center space-x-1">
                  <Heart className="h-4 w-4 text-red-500" />
                  <span>Productos naturales</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Award className="h-4 w-4 text-yellow-500" />
                  <span>Calidad premium</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Truck className="h-4 w-4 text-blue-500" />
                  <span>Envíos a domicilio</span>
                </span>
              </div>
            </motion.div>

            {/* Features Grid */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <div className="glass-card rounded-2xl p-6 text-center">
                <div className="w-12 h-12 bg-[var(--organic-primary)] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Leaf className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">100% Orgánico</h3>
                <p className="text-muted-foreground">Productos certificados sin químicos ni pesticidas artificiales</p>
              </div>

              <div className="glass-card rounded-2xl p-6 text-center">
                <div className="w-12 h-12 bg-[var(--organic-primary)] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Salud Natural</h3>
                <p className="text-muted-foreground">Nutre tu cuerpo con la pureza de la naturaleza</p>
              </div>

              <div className="glass-card rounded-2xl p-6 text-center">
                <div className="w-12 h-12 bg-[var(--organic-primary)] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Truck className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Entrega Rápida</h3>
                <p className="text-muted-foreground">Envíos a domicilio en Posadas, Misiones</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Product Catalog */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-7xl">
            <ProductCatalog
              activeCategory={activeCategory}
              onCartUpdate={handleCartUpdate}
            />
          </div>
        </section>

        {/* Store Map */}
        <section id="mapa" className="relative scroll-mt-20">
          <StoreMap />
        </section>

        {/* Contact Info */}
        <motion.section 
          className="py-16 px-4 bg-gradient-to-r from-[var(--organic-primary)]/5 to-[var(--organic-secondary)]/5"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="container mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold text-foreground mb-8">
              🌱 ¿Listo para una vida más saludable?
            </h2>
            
            <div className="glass-card rounded-2xl p-8 mb-8">
              <p className="text-xl text-muted-foreground mb-6">
                Descubre nuestra selección de frutos secos, aceites orgánicos, semillas nutritivas y mucho más.
                Todos nuestros productos son cuidadosamente seleccionados para garantizar la máxima calidad y frescura.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                <div>
                  <h4 className="font-semibold text-foreground mb-3">📦 Nuestros Productos</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Frutos secos premium</li>
                    <li>• Aceites orgánicos prensados en frío</li>
                    <li>• Galletitas artesanales saludables</li>
                    <li>• Semillas nutritivas y superfoods</li>
                    <li>• Productos especiales y estacionales</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-foreground mb-3">🚚 Nuestros Servicios</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Entrega a domicilio en Posadas</li>
                    <li>• Retiro sin costo en tienda</li>
                    <li>• Asesoramiento nutricional personalizado</li>
                    <li>• Promociones y descuentos especiales</li>
                    <li>• Atención por WhatsApp e Instagram</li>
                  </ul>
                </div>
              </div>
            </div>

            <p className="text-muted-foreground">
              <strong>Organic Store</strong> - Tu bienestar es nuestra prioridad 🌿
            </p>
          </div>
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="glass-strong border-t border-white/20 py-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                  <img 
                    src="https://i.ibb.co/mVC9JMz1/Dise-o-sin-t-tulo-39.png" 
                    alt="Organic Store Logo" 
                    className="w-6 h-6 object-contain"
                  />
                </div>
                <span className="font-bold text-foreground">Organic Store</span>
              </div>
              <p className="text-muted-foreground">
                Tu tienda de confianza para productos orgánicos y naturales en Posadas, Misiones.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">Contacto</h4>
              <div className="space-y-2 text-muted-foreground">
                <p>📍 Posadas, Misiones, Argentina</p>
                <p>📱 WhatsApp: 3764888611</p>
                <p>📷 Instagram: @organicstore.arg</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">Horarios</h4>
              <div className="space-y-1 text-muted-foreground">
                <p>Lun - Vie: 8:00 - 18:00</p>
                <p>Sábados: 8:00 - 14:00</p>
                <p>Domingos: Cerrado</p>
              </div>
            </div>
          </div>

          <div className="border-t border-white/20 mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 Organic Store. Todos los derechos reservados. 🌿</p>
          </div>
        </div>
      </footer>

      {/* Admin Panel */}
      <AdminPanel
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
      />

      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}