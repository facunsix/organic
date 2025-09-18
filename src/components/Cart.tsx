import React, { useState, useEffect } from 'react';
import { X, ShoppingCart, Plus, Minus, Trash2, MessageCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion, AnimatePresence } from 'motion/react';
import { projectId } from '../utils/supabase/info';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';

interface CartItem {
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
    weight: string;
    promotion?: {
      type: 'discount';
      value: number;
    } | null;
  };
}

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Cart({ isOpen, onClose }: CartProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, token } = useAuth();

  useEffect(() => {
    if (isOpen && user) {
      fetchCart();
    }
  }, [isOpen, user]);

  const fetchCart = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d/cart`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCartItems(data.cart?.items || []);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!token) return;

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d/cart/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, quantity })
      });

      if (response.ok) {
        await fetchCart();
        if (quantity === 0) {
          toast.success('Producto eliminado del carrito');
        }
      } else {
        toast.error('Error al actualizar el carrito');
      }
    } catch (error) {
      console.error('Error updating cart:', error);
      toast.error('Error al actualizar el carrito');
    }
  };

  const clearCart = async () => {
    if (!token) return;

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d/cart`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setCartItems([]);
        toast.success('Carrito limpiado');
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      toast.error('Error al limpiar el carrito');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(price);
  };

  const calculateDiscountedPrice = (price: number, promotion: CartItem['product']['promotion']) => {
    if (promotion?.type === 'discount') {
      return price * (1 - promotion.value / 100);
    }
    return price;
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = calculateDiscountedPrice(item.product.price, item.product.promotion);
      return total + (price * item.quantity);
    }, 0);
  };

  const handleWhatsAppOrder = () => {
    const orderDetails = cartItems.map(item => {
      const price = calculateDiscountedPrice(item.product.price, item.product.promotion);
      return `• ${item.product.name} (${item.product.weight}) x${item.quantity} - ${formatPrice(price * item.quantity)}`;
    }).join('\n');

    const total = calculateTotal();
    const message = `¡Hola! Me gustaría hacer el siguiente pedido:\n\n${orderDetails}\n\n*Total: ${formatPrice(total)}*\n\n¿Podrían confirmar disponibilidad y coordinar la entrega?`;
    
    window.open(`https://wa.me/5493764888611?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex">
        {/* Backdrop */}
        <motion.div
          className="flex-1 bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Cart Panel */}
        <motion.div
          className="w-full max-w-md bg-background glass-strong shadow-2xl overflow-hidden"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/20">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-5 w-5 text-[var(--organic-primary)]" />
              <h2 className="text-lg font-semibold text-foreground">
                Carrito ({cartItems.length})
              </h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col max-h-[calc(100vh-120px)]">
            {!user ? (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="text-center">
                  <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    Inicia sesión para ver tu carrito
                  </p>
                </div>
              </div>
            ) : loading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="animate-spin w-6 h-6 border-2 border-[var(--organic-primary)] border-t-transparent rounded-full"></div>
              </div>
            ) : cartItems.length === 0 ? (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="text-center">
                  <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">Tu carrito está vacío</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Agrega productos para comenzar
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {cartItems.map((item) => {
                    const discountedPrice = calculateDiscountedPrice(item.product.price, item.product.promotion);
                    
                    return (
                      <motion.div
                        key={item.productId}
                        className="glass-card rounded-lg p-3 border border-white/20"
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                      >
                        <div className="flex space-x-3">
                          <ImageWithFallback
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                          
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground truncate">
                              {item.product.name}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {item.product.weight}
                            </p>
                            
                            <div className="flex items-center space-x-2 mt-1">
                              {item.product.promotion ? (
                                <>
                                  <span className="font-semibold text-[var(--organic-primary)]">
                                    {formatPrice(discountedPrice)}
                                  </span>
                                  <span className="text-xs text-muted-foreground line-through">
                                    {formatPrice(item.product.price)}
                                  </span>
                                  <Badge variant="secondary" className="text-xs">
                                    -{item.product.promotion.value}%
                                  </Badge>
                                </>
                              ) : (
                                <span className="font-semibold text-[var(--organic-primary)]">
                                  {formatPrice(item.product.price)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="h-8 w-8 p-0"
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            
                            <span className="w-8 text-center font-medium">
                              {item.quantity}
                            </span>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="h-8 w-8 p-0"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>

                          <div className="flex items-center space-x-2">
                            <span className="font-semibold">
                              {formatPrice(discountedPrice * item.quantity)}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => updateQuantity(item.productId, 0)}
                              className="text-destructive hover:text-destructive h-8 w-8 p-0"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Footer */}
                <div className="border-t border-white/20 p-4 space-y-3">
                  {/* Total */}
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-foreground">Total:</span>
                    <span className="text-xl font-bold text-[var(--organic-primary)]">
                      {formatPrice(calculateTotal())}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <Button
                      onClick={handleWhatsAppOrder}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Ordenar por WhatsApp
                    </Button>
                    
                    <Button
                      onClick={clearCart}
                      variant="outline"
                      className="w-full text-destructive border-destructive hover:bg-destructive hover:text-white"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Limpiar Carrito
                    </Button>
                  </div>

                  <p className="text-xs text-muted-foreground text-center">
                    Los pedidos se confirman y coordinan por WhatsApp
                  </p>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}