import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Plus, Minus, Tag, X, MessageCircle } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion, AnimatePresence } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner@2.0.3';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  promotion?: {
    type: 'discount';
    value: number;
  } | null;
  weight: string;
}

interface ProductCatalogProps {
  activeCategory: string;
  onCartUpdate: () => void;
}

// Modal de detalles del producto
function ProductModal({ product, isOpen, onClose, onAddToCart }: {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product]);

  if (!product) return null;

  const discountedPrice = product.promotion?.type === 'discount' 
    ? product.price * (1 - product.promotion.value / 100) 
    : product.price;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleWhatsAppOrder = () => {
    const message = `Hola! Me interesa el producto: ${product.name} - ${formatPrice(product.price)} (${product.weight}). Cantidad: ${quantity}`;
    window.open(`https://wa.me/5493764888611?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden mx-auto"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3 }}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="absolute top-4 right-4 z-10 text-white hover:bg-black/20 rounded-full w-10 h-10 p-0 bg-black/50"
            >
              <X className="h-5 w-5" />
            </Button>

            <div className="grid grid-cols-1 lg:grid-cols-2">
              {/* Imagen del producto */}
              <div className="relative bg-gradient-to-br from-[var(--organic-accent)] to-[var(--organic-neutral)] p-8 flex items-center justify-center">
                <div className="aspect-square w-full max-w-md relative">
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {product.promotion && (
                  <Badge className="absolute top-6 left-6 bg-red-500 text-white px-3 py-1">
                    <Tag className="h-4 w-4 mr-1" />
                    -{product.promotion.value}%
                  </Badge>
                )}
              </div>

              {/* Detalles del producto */}
              <div className="p-10 space-y-8 flex flex-col justify-center">
                <div>
                  <h2 className="text-3xl font-bold text-[var(--organic-primary-dark)] mb-3">
                    {product.name}
                  </h2>
                  <p className="text-xl text-[var(--organic-primary)] font-medium">
                    {product.weight}
                  </p>
                </div>

                <p className="text-gray-600 leading-relaxed text-lg">
                  {product.description}
                </p>

                {/* Precio */}
                <div className="space-y-2">
                  {product.promotion ? (
                    <div className="flex items-center space-x-4">
                      <span className="text-4xl font-bold text-[var(--organic-primary)]">
                        {formatPrice(discountedPrice)}
                      </span>
                      <span className="text-2xl text-gray-500 line-through">
                        {formatPrice(product.price)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-4xl font-bold text-[var(--organic-primary)]">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </div>

                {/* Stock */}
                <div className="flex items-center space-x-3">
                  <span className="text-base text-gray-600">Stock disponible:</span>
                  <Badge 
                    variant={product.stock > 10 ? "secondary" : product.stock > 0 ? "outline" : "destructive"}
                    className="px-3 py-1"
                  >
                    {product.stock} unidades
                  </Badge>
                </div>

                {/* Cantidad */}
                <div className="space-y-4">
                  <label className="text-base font-medium text-gray-700">Cantidad:</label>
                  <div className="flex items-center space-x-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-12 h-12 rounded-full"
                    >
                      <Minus className="h-5 w-5" />
                    </Button>
                    
                    <span className="w-16 text-center font-semibold text-xl">{quantity}</span>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                      className="w-12 h-12 rounded-full"
                    >
                      <Plus className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                {/* Botones de acción */}
                <div className="space-y-4 pt-4">
                  <Button
                    onClick={() => {
                      for (let i = 0; i < quantity; i++) {
                        onAddToCart(product);
                      }
                      onClose();
                    }}
                    disabled={product.stock === 0}
                    className="w-full h-14 bg-gradient-to-r from-[var(--organic-primary)] to-[var(--organic-primary-dark)] hover:from-[var(--organic-primary-dark)] hover:to-[var(--organic-primary)] text-white rounded-xl font-medium transition-all duration-300 text-lg"
                  >
                    <ShoppingCart className="h-6 w-6 mr-3" />
                    {product.stock === 0 ? 'Sin Stock' : `Agregar ${quantity} al carrito`}
                  </Button>
                  
                  <Button
                    onClick={handleWhatsAppOrder}
                    variant="outline"
                    className="w-full h-14 border-green-500 text-green-600 hover:bg-green-50 rounded-xl font-medium text-lg"
                  >
                    <MessageCircle className="h-6 w-6 mr-3" />
                    Consultar por WhatsApp
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

const categoryNames = {
  'frutos_secos': 'Frutos Secos',
  'aceites': 'Aceites',
  'galletitas': 'Galletitas',
  'semillas': 'Semillas',
  'varios': 'Varios'
};

// Productos por defecto para modo offline
const getDefaultProducts = (): Product[] => [
  {
    id: "1",
    name: "Almendras Orgánicas",
    description: "Almendras peladas de primera calidad, ricas en vitamina E y proteínas. Perfectas para snacks saludables y como ingrediente en recetas nutritivas.",
    price: 2500,
    category: "frutos_secos",
    image: "https://images.unsplash.com/photo-1701591232831-af984cecc077?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwbnV0cyUyMGFsbW9uZHMlMjB3YWxudXRzfGVufDF8fHx8MTc1ODA1OTk0N3ww&ixlib=rb-4.1.0&q=80&w=1080",
    stock: 50,
    promotion: null,
    weight: "500g"
  },
  {
    id: "2",
    name: "Nueces Premium",
    description: "Nueces enteras seleccionadas, excelente fuente de omega-3 y antioxidantes naturales. Ideales para el cerebro y la salud cardiovascular.",
    price: 3200,
    category: "frutos_secos",
    image: "https://images.unsplash.com/photo-1701591232831-af984cecc077?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwbnV0cyUyMGFsbW9uZHMlMjB3YWxudXRzfGVufDF8fHx8MTc1ODA1OTk0N3ww&ixlib=rb-4.1.0&q=80&w=1080",
    stock: 30,
    promotion: { type: "discount", value: 15 },
    weight: "500g"
  },
  {
    id: "3",
    name: "Aceite de Coco Orgánico",
    description: "Aceite de coco virgen extra, prensado en frío. Ideal para cocinar a altas temperaturas y cuidado personal natural.",
    price: 1800,
    category: "aceites",
    image: "https://images.unsplash.com/photo-1757801333069-f7b3cabaec4a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwb2lscyUyMGJvdHRsZXMlMjBraXRjaGVufGVufDF8fHx8MTc1ODA1OTk0N3ww&ixlib=rb-4.1.0&q=80&w=1080",
    stock: 25,
    promotion: null,
    weight: "500ml"
  },
  {
    id: "4",
    name: "Galletitas de Avena",
    description: "Galletitas artesanales de avena con semillas, sin azúcar refinada. Endulzadas naturalmente con miel orgánica.",
    price: 1200,
    category: "galletitas",
    image: "https://images.unsplash.com/photo-1671915769368-6f22dbc0f9cb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwY29va2llcyUyMGhlYWx0aHklMjBzbmFja3N8ZW58MXx8fHwxNzU4MDU5OTQ4fDA&ixlib=rb-4.1.0&q=80&w=1080",
    stock: 40,
    promotion: null,
    weight: "300g"
  },
  {
    id: "5",
    name: "Semillas de Chía",
    description: "Semillas de chía premium, ricas en omega-3, fibra y proteínas. Perfectas para desayunos, smoothies y como superalimento.",
    price: 1500,
    category: "semillas",
    image: "https://images.unsplash.com/photo-1674880659652-586a0a007afb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwc2VlZHMlMjBjaGlhJTIwZmxheHxlbnwxfHx8fDE3NTgwNTk5NDh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    stock: 60,
    promotion: { type: "discount", value: 10 },
    weight: "250g"
  },
  {
    id: "6",
    name: "Mix Energético",
    description: "Mezcla especial de frutos secos y semillas para deportistas. Alta energía, proteínas y nutrientes esenciales para el rendimiento.",
    price: 2800,
    category: "varios",
    image: "https://images.unsplash.com/photo-1731390210280-3ad87c6af215?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwZm9vZCUyMGhlYWx0aHklMjBwcm9kdWN0c3xlbnwxfHx8fDE3NTgwNTk5NDl8MA&ixlib=rb-4.1.0&q=80&w=1080",
    stock: 35,
    promotion: null,
    weight: "400g"
  }
];

export function ProductCatalog({ activeCategory, onCartUpdate }: ProductCatalogProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const { user, token } = useAuth();

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, activeCategory, searchTerm]);

  const fetchProducts = async () => {
    try {
      // Usar URL fallback si projectId no está disponible
      const baseUrl = projectId === 'demo-project' 
        ? 'http://localhost:8000/functions/v1/make-server-a5d98d2d'
        : `https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d`;
        
      const response = await fetch(`${baseUrl}/products`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      } else {
        // Si falla la conexión, usar productos por defecto
        console.warn('Failed to fetch from server, using default products');
        setProducts(getDefaultProducts());
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      // Usar productos por defecto en caso de error
      setProducts(getDefaultProducts());
      toast.error('Usando catálogo sin conexión');
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    // Filter by category
    if (activeCategory !== 'all') {
      filtered = filtered.filter(product => product.category === activeCategory);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  };

  const addToCart = async (product: Product) => {
    if (!user) {
      toast.error('Debes iniciar sesión para agregar productos al carrito');
      return;
    }

    try {
      // Usar URL fallback si projectId no está disponible
      const baseUrl = projectId === 'demo-project' 
        ? 'http://localhost:8000/functions/v1/make-server-a5d98d2d'
        : `https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d`;

      const response = await fetch(`${baseUrl}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1
        })
      });

      if (response.ok) {
        toast.success(`${product.name} agregado al carrito`);
        onCartUpdate();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al agregar al carrito');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      // En modo demo, simular éxito
      if (projectId === 'demo-project' || token === 'demo-token') {
        toast.success(`${product.name} agregado al carrito (modo demo)`);
        onCartUpdate();
      } else {
        toast.error('Error al agregar al carrito');
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(price);
  };

  const calculateDiscountedPrice = (price: number, promotion: Product['promotion']) => {
    if (promotion?.type === 'discount') {
      return price * (1 - promotion.value / 100);
    }
    return price;
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleWhatsAppOrder = (product: Product) => {
    const message = `Hola! Me interesa el producto: ${product.name} - ${formatPrice(product.price)} (${product.weight})`;
    window.open(`https://wa.me/5493764888611?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="glass-card rounded-2xl p-4 animate-pulse">
            <div className="w-full h-48 bg-muted rounded-xl mb-4"></div>
            <div className="h-4 bg-muted rounded mb-2"></div>
            <div className="h-3 bg-muted rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Buscar productos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 glass-card border-white/30"
        />
      </div>

      {/* Category Title */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-2">
          {activeCategory === 'all' ? 'Todos los Productos' : categoryNames[activeCategory as keyof typeof categoryNames]}
        </h2>
        <p className="text-muted-foreground">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'} disponibles
        </p>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product, index) => {
          const discountedPrice = calculateDiscountedPrice(product.price, product.promotion);
          
          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card 
                className="glass-card border-white/30 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer"
                onClick={() => handleProductClick(product)}
              >
                {/* Product Image */}
                <div className="relative bg-gradient-to-br from-[var(--organic-accent)] to-[var(--organic-neutral)] p-8 flex items-center justify-center">
                  <div className="aspect-square w-full max-w-md relative">
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Promotion Badge */}
                  {product.promotion && (
                    <Badge className="absolute top-6 left-6 bg-red-500 text-white px-3 py-1">
                      <Tag className="h-4 w-4 mr-1" />
                      -{product.promotion.value}%
                    </Badge>
                  )}

                  {/* Stock Badge */}
                  <Badge 
                    variant={product.stock > 10 ? "secondary" : product.stock > 0 ? "outline" : "destructive"}
                    className="absolute top-3 right-3"
                  >
                    Stock: {product.stock}
                  </Badge>
                </div>

                <div className="p-4 space-y-3">
                  {/* Product Name & Weight */}
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">{product.weight}</p>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {product.description}
                  </p>

                  {/* Price */}
                  <div className="flex items-center space-x-2">
                    {product.promotion ? (
                      <>
                        <span className="text-lg font-bold text-[var(--organic-primary)]">
                          {formatPrice(discountedPrice)}
                        </span>
                        <span className="text-sm text-muted-foreground line-through">
                          {formatPrice(product.price)}
                        </span>
                      </>
                    ) : (
                      <span className="text-lg font-bold text-[var(--organic-primary)]">
                        {formatPrice(product.price)}
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                      }}
                      disabled={product.stock === 0}
                      className="flex-1 bg-[var(--organic-primary)] hover:bg-[var(--organic-primary-dark)] text-white"
                      size="sm"
                    >
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      {product.stock === 0 ? 'Sin Stock' : 'Agregar'}
                    </Button>
                    
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWhatsAppOrder(product);
                      }}
                      variant="outline"
                      size="sm"
                      className="border-green-500 text-green-600 hover:bg-green-50"
                    >
                      WhatsApp
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 && !loading && (
        <motion.div
          className="text-center py-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="w-24 h-24 mx-auto mb-4 bg-[var(--organic-accent)] rounded-full flex items-center justify-center">
            <Search className="h-12 w-12 text-[var(--organic-primary)]" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">
            No se encontraron productos
          </h3>
          <p className="text-muted-foreground">
            Intenta con otros términos de búsqueda o explora diferentes categorías
          </p>
        </motion.div>
      )}

      {/* Product Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onAddToCart={addToCart}
      />
    </div>
  );
}