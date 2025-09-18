import React, { useState, useEffect } from 'react';
import { X, Plus, Edit, Trash2, Save, Package, TrendingUp, ShoppingCart, DollarSign } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion, AnimatePresence } from 'framer-motion';

import { projectId } from '../utils/supabase/info';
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

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const categories = [
  { value: 'frutos_secos', label: 'Frutos Secos' },
  { value: 'aceites', label: 'Aceites' },
  { value: 'galletitas', label: 'Galletitas' },
  { value: 'semillas', label: 'Semillas' },
  { value: 'varios', label: 'Varios' }
];

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image: '',
    stock: '',
    weight: '',
    promotionType: '',
    promotionValue: ''
  });

  const { token } = useAuth();

  useEffect(() => {
    if (isOpen) {
      fetchProducts();
    }
  }, [isOpen]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d/products`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      image: '',
      stock: '',
      weight: '',
      promotionType: '',
      promotionValue: ''
    });
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      image: product.image,
      stock: product.stock.toString(),
      weight: product.weight,
      promotionType: product.promotion?.type || '',
      promotionValue: product.promotion?.value.toString() || ''
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        image: formData.image,
        stock: parseInt(formData.stock),
        weight: formData.weight,
        promotion: formData.promotionType && formData.promotionValue ? {
          type: formData.promotionType,
          value: parseFloat(formData.promotionValue)
        } : null
      };

      const url = editingProduct 
        ? `https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d/admin/products/${editingProduct.id}`
        : `https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d/admin/products`;

      const response = await fetch(url, {
        method: editingProduct ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      if (response.ok) {
        toast.success(editingProduct ? 'Producto actualizado' : 'Producto creado');
        await fetchProducts();
        resetForm();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al guardar producto');
      }
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error('Error al guardar producto');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      return;
    }

    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-a5d98d2d/admin/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success('Producto eliminado');
        await fetchProducts();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Error al eliminar producto');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Error al eliminar producto');
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(price);
  };

  const stats = {
    totalProducts: products.length,
    totalStock: products.reduce((sum, p) => sum + p.stock, 0),
    productsWithPromotion: products.filter(p => p.promotion).length,
    averagePrice: products.length > 0 ? products.reduce((sum, p) => sum + p.price, 0) / products.length : 0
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

        {/* Panel */}
        <motion.div
          className="w-full max-w-6xl bg-background glass-strong shadow-2xl overflow-hidden"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/20">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[var(--organic-primary)] rounded-full flex items-center justify-center">
                <Package className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Panel de Administración</h2>
                <p className="text-muted-foreground">Gestiona productos, stock y promociones</p>
              </div>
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

          <div className="flex-1 overflow-y-auto max-h-[calc(100vh-100px)]">
            <div className="p-6 space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="glass-card border-white/30 p-4">
                  <div className="flex items-center space-x-3">
                    <Package className="h-8 w-8 text-[var(--organic-primary)]" />
                    <div>
                      <p className="text-2xl font-bold text-foreground">{stats.totalProducts}</p>
                      <p className="text-sm text-muted-foreground">Productos</p>
                    </div>
                  </div>
                </Card>

                <Card className="glass-card border-white/30 p-4">
                  <div className="flex items-center space-x-3">
                    <ShoppingCart className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="text-2xl font-bold text-foreground">{stats.totalStock}</p>
                      <p className="text-sm text-muted-foreground">Stock Total</p>
                    </div>
                  </div>
                </Card>

                <Card className="glass-card border-white/30 p-4">
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-8 w-8 text-green-500" />
                    <div>
                      <p className="text-2xl font-bold text-foreground">{stats.productsWithPromotion}</p>
                      <p className="text-sm text-muted-foreground">Con Promoción</p>
                    </div>
                  </div>
                </Card>

                <Card className="glass-card border-white/30 p-4">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="h-8 w-8 text-yellow-500" />
                    <div>
                      <p className="text-2xl font-bold text-foreground">{formatPrice(stats.averagePrice)}</p>
                      <p className="text-sm text-muted-foreground">Precio Promedio</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Actions */}
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-foreground">Gestión de Productos</h3>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-[var(--organic-primary)] hover:bg-[var(--organic-primary-dark)] text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nuevo Producto
                </Button>
              </div>

              {/* Product Form */}
              {showForm && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="glass-card border-white/30 p-6">
                    <h4 className="text-lg font-semibold text-foreground mb-4">
                      {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                    </h4>
                    
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nombre</Label>
                        <Input
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          className="bg-input-background/80"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="weight">Peso/Tamaño</Label>
                        <Input
                          id="weight"
                          name="weight"
                          value={formData.weight}
                          onChange={handleInputChange}
                          required
                          placeholder="ej: 500g, 250ml"
                          className="bg-input-background/80"
                        />
                      </div>

                      <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="description">Descripción</Label>
                        <Textarea
                          id="description"
                          name="description"
                          value={formData.description}
                          onChange={handleInputChange}
                          required
                          rows={3}
                          className="bg-input-background/80"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="price">Precio</Label>
                        <Input
                          id="price"
                          name="price"
                          type="number"
                          step="0.01"
                          value={formData.price}
                          onChange={handleInputChange}
                          required
                          className="bg-input-background/80"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="stock">Stock</Label>
                        <Input
                          id="stock"
                          name="stock"
                          type="number"
                          value={formData.stock}
                          onChange={handleInputChange}
                          required
                          className="bg-input-background/80"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="category">Categoría</Label>
                        <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                          <SelectTrigger className="bg-input-background/80">
                            <SelectValue placeholder="Seleccionar categoría" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="image">URL de Imagen</Label>
                        <Input
                          id="image"
                          name="image"
                          type="url"
                          value={formData.image}
                          onChange={handleInputChange}
                          required
                          className="bg-input-background/80"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="promotionValue">Promoción (%)</Label>
                        <Input
                          id="promotionValue"
                          name="promotionValue"
                          type="number"
                          min="0"
                          max="100"
                          value={formData.promotionValue}
                          onChange={handleInputChange}
                          placeholder="ej: 15 para 15%"
                          className="bg-input-background/80"
                        />
                      </div>

                      <div className="md:col-span-2 flex space-x-3">
                        <Button
                          type="submit"
                          disabled={loading}
                          className="bg-[var(--organic-primary)] hover:bg-[var(--organic-primary-dark)] text-white"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          {loading ? 'Guardando...' : 'Guardar'}
                        </Button>
                        
                        <Button
                          type="button"
                          variant="outline"
                          onClick={resetForm}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  </Card>
                </motion.div>
              )}

              {/* Products List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <Card className="glass-card border-white/30 overflow-hidden">
                      <div className="relative">
                        <ImageWithFallback
                          src={product.image}
                          alt={product.name}
                          className="w-full h-40 object-cover"
                        />
                        {product.promotion && (
                          <Badge className="absolute top-2 left-2 bg-red-500 text-white">
                            -{product.promotion.value}%
                          </Badge>
                        )}
                        <Badge 
                          variant={product.stock > 10 ? "secondary" : product.stock > 0 ? "outline" : "destructive"}
                          className="absolute top-2 right-2"
                        >
                          Stock: {product.stock}
                        </Badge>
                      </div>

                      <div className="p-4 space-y-2">
                        <h4 className="font-semibold text-foreground">{product.name}</h4>
                        <p className="text-sm text-muted-foreground">{product.weight}</p>
                        <p className="text-lg font-bold text-[var(--organic-primary)]">
                          {formatPrice(product.price)}
                        </p>

                        <div className="flex space-x-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(product)}
                            className="flex-1"
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
                            className="text-destructive border-destructive hover:bg-destructive hover:text-white"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {products.length === 0 && !loading && (
                <div className="text-center py-12">
                  <Package className="h-16 w-16 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No hay productos cargados</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}