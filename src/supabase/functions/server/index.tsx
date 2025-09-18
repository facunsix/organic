import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";

const app = new Hono();

// CORS y logger
app.use("*", cors({
  origin: "*",
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
}));
app.use("*", logger(console.log));

// Cliente Supabase (puede ser null en modo demo)
let supabase: any = null;

try {
  if (Deno.env.get("SUPABASE_URL") && Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) {
    supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    console.log("Supabase client initialized");
  } else {
    console.log("Running in demo mode - Supabase not configured");
  }
} catch (error) {
  console.error("Error initializing Supabase:", error);
  console.log("Continuing in demo mode");
}

// Almacenamiento en memoria para modo demo
const demoStorage = new Map<string, any>();

// Helper para KV store
const kvStore = {
  async get(key: string) {
    if (supabase) {
      try {
        const { get } = await import('./kv_store.tsx');
        return await get(key);
      } catch (error) {
        console.error('KV store error:', error);
        return demoStorage.get(key) || null;
      }
    }
    return demoStorage.get(key) || null;
  },

  async set(key: string, value: any) {
    if (supabase) {
      try {
        const { set } = await import('./kv_store.tsx');
        return await set(key, value);
      } catch (error) {
        console.error('KV store error:', error);
        demoStorage.set(key, value);
      }
    } else {
      demoStorage.set(key, value);
    }
  },

  async del(key: string) {
    if (supabase) {
      try {
        const { del } = await import('./kv_store.tsx');
        return await del(key);
      } catch (error) {
        console.error('KV store error:', error);
        demoStorage.delete(key);
      }
    } else {
      demoStorage.delete(key);
    }
  },

  async getByPrefix(prefix: string) {
    if (supabase) {
      try {
        const { getByPrefix } = await import('./kv_store.tsx');
        return await getByPrefix(prefix);
      } catch (error) {
        console.error('KV store error:', error);
        const results = [];
        for (const [key, value] of demoStorage.entries()) {
          if (key.startsWith(prefix)) {
            results.push(value);
          }
        }
        return results;
      }
    } else {
      const results = [];
      for (const [key, value] of demoStorage.entries()) {
        if (key.startsWith(prefix)) {
          results.push(value);
        }
      }
      return results;
    }
  }
};

// Productos de ejemplo para cargar inicialmente
const initialProducts = [
  {
    id: "1",
    name: "Almendras Orgánicas",
    description: "Almendras peladas de primera calidad, ricas en vitamina E y proteínas. Perfectas para snacks saludables.",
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
    description: "Nueces enteras seleccionadas, excelente fuente de omega-3 y antioxidantes naturales.",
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
    description: "Aceite de coco virgen extra, prensado en frío. Ideal para cocinar y cuidado personal.",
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
    description: "Galletitas artesanales de avena con semillas, sin azúcar refinada. Endulzadas naturalmente.",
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
    description: "Semillas de chía premium, ricas en omega-3, fibra y proteínas. Perfectas para desayunos y smoothies.",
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
    description: "Mezcla especial de frutos secos y semillas para deportistas. Alta energía y nutrientes.",
    price: 2800,
    category: "varios",
    image: "https://images.unsplash.com/photo-1731390210280-3ad87c6af215?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwZm9vZCUyMGhlYWx0aHklMjBwcm9kdWN0c3xlbnwxfHx8fDE3NTgwNTk5NDl8MA&ixlib=rb-4.1.0&q=80&w=1080",
    stock: 35,
    promotion: null,
    weight: "400g"
  }
];

// Función para inicializar productos
async function initializeProducts() {
  try {
    const existingProducts = await kvStore.getByPrefix("product:");
    if (existingProducts.length === 0) {
      console.log("Inicializando productos...");
      for (const product of initialProducts) {
        await kvStore.set(`product:${product.id}`, product);
      }
      console.log("Productos inicializados correctamente");
    }
  } catch (error) {
    console.error("Error inicializando productos:", error);
  }
}

// Inicializar productos al arrancar el servidor
initializeProducts();

// Middleware de autenticación
async function requireAuth(c: any, next: any) {
  const accessToken = c.req.header("Authorization")?.split(" ")[1];
  if (!accessToken) {
    return c.json({ error: "Token de acceso requerido" }, 401);
  }

  // En modo demo, aceptar token demo
  if (accessToken === 'demo-token') {
    c.set("user", { id: 'demo-admin', email: 'admin@gmail.com' });
    await next();
    return;
  }

  if (!supabase) {
    return c.json({ error: "Servicio de autenticación no disponible" }, 503);
  }

  try {
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: "Token inválido" }, 401);
    }
    c.set("user", user);
    await next();
  } catch (error) {
    console.error("Error en autenticación:", error);
    return c.json({ error: "Error de autenticación" }, 401);
  }
}

// Middleware de admin
async function requireAdmin(c: any, next: any) {
  const user = c.get("user");
  if (user.email !== "admin@gmail.com") {
    return c.json({ error: "Acceso de administrador requerido" }, 403);
  }
  await next();
}

// RUTAS DE AUTENTICACIÓN

// Registro de usuario
app.post("/make-server-a5d98d2d/auth/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automáticamente confirma el email ya que no hay servidor de email configurado
      email_confirm: true
    });

    if (error) {
      console.error("Error en registro:", error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      success: true, 
      message: "Usuario registrado exitosamente",
      user: data.user 
    });
  } catch (error) {
    console.error("Error en signup:", error);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

// RUTAS DE PRODUCTOS

// Obtener todos los productos
app.get("/make-server-a5d98d2d/products", async (c) => {
  try {
    const products = await kvStore.getByPrefix("product:");
    return c.json({ products });
  } catch (error) {
    console.error("Error obteniendo productos:", error);
    return c.json({ error: "Error obteniendo productos" }, 500);
  }
});

// Obtener productos por categoría
app.get("/make-server-a5d98d2d/products/category/:category", async (c) => {
  try {
    const category = c.req.param("category");
    const allProducts = await kvStore.getByPrefix("product:");
    const products = allProducts.filter(p => p.category === category);
    return c.json({ products });
  } catch (error) {
    console.error("Error obteniendo productos por categoría:", error);
    return c.json({ error: "Error obteniendo productos" }, 500);
  }
});

// Obtener producto por ID
app.get("/make-server-a5d98d2d/products/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const product = await kvStore.get(`product:${id}`);
    
    if (!product) {
      return c.json({ error: "Producto no encontrado" }, 404);
    }
    
    return c.json({ product });
  } catch (error) {
    console.error("Error obteniendo producto:", error);
    return c.json({ error: "Error obteniendo producto" }, 500);
  }
});

// RUTAS DE ADMINISTRACIÓN (requieren admin)

// Crear producto
app.post("/make-server-a5d98d2d/admin/products", requireAuth, requireAdmin, async (c) => {
  try {
    const product = await c.req.json();
    const id = Date.now().toString();
    const newProduct = { ...product, id };
    
    await kvStore.set(`product:${id}`, newProduct);
    
    return c.json({ 
      success: true, 
      message: "Producto creado exitosamente",
      product: newProduct 
    });
  } catch (error) {
    console.error("Error creando producto:", error);
    return c.json({ error: "Error creando producto" }, 500);
  }
});

// Actualizar producto
app.put("/make-server-a5d98d2d/admin/products/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param("id");
    const updates = await c.req.json();
    
    const existingProduct = await kvStore.get(`product:${id}`);
    if (!existingProduct) {
      return c.json({ error: "Producto no encontrado" }, 404);
    }
    
    const updatedProduct = { ...existingProduct, ...updates };
    await kvStore.set(`product:${id}`, updatedProduct);
    
    return c.json({ 
      success: true, 
      message: "Producto actualizado exitosamente",
      product: updatedProduct 
    });
  } catch (error) {
    console.error("Error actualizando producto:", error);
    return c.json({ error: "Error actualizando producto" }, 500);
  }
});

// Eliminar producto
app.delete("/make-server-a5d98d2d/admin/products/:id", requireAuth, requireAdmin, async (c) => {
  try {
    const id = c.req.param("id");
    
    const existingProduct = await kvStore.get(`product:${id}`);
    if (!existingProduct) {
      return c.json({ error: "Producto no encontrado" }, 404);
    }
    
    await kvStore.del(`product:${id}`);
    
    return c.json({ 
      success: true, 
      message: "Producto eliminado exitosamente" 
    });
  } catch (error) {
    console.error("Error eliminando producto:", error);
    return c.json({ error: "Error eliminando producto" }, 500);
  }
});

// RUTAS DE CARRITO (requieren auth)

// Obtener carrito del usuario
app.get("/make-server-a5d98d2d/cart", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const cart = await kvStore.get(`cart:${user.id}`) || { items: [] };
    return c.json({ cart });
  } catch (error) {
    console.error("Error obteniendo carrito:", error);
    return c.json({ error: "Error obteniendo carrito" }, 500);
  }
});

// Agregar al carrito
app.post("/make-server-a5d98d2d/cart/add", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const { productId, quantity = 1 } = await c.req.json();
    
    // Verificar que el producto existe
    const product = await kvStore.get(`product:${productId}`);
    if (!product) {
      return c.json({ error: "Producto no encontrado" }, 404);
    }
    
    const cart = await kvStore.get(`cart:${user.id}`) || { items: [] };
    
    // Buscar si el producto ya está en el carrito
    const existingItemIndex = cart.items.findIndex(item => item.productId === productId);
    
    if (existingItemIndex > -1) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({ productId, quantity, product });
    }
    
    await kvStore.set(`cart:${user.id}`, cart);
    
    return c.json({ 
      success: true, 
      message: "Producto agregado al carrito",
      cart 
    });
  } catch (error) {
    console.error("Error agregando al carrito:", error);
    return c.json({ error: "Error agregando al carrito" }, 500);
  }
});

// Actualizar cantidad en carrito
app.put("/make-server-a5d98d2d/cart/update", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    const { productId, quantity } = await c.req.json();
    
    const cart = await kvStore.get(`cart:${user.id}`) || { items: [] };
    
    const itemIndex = cart.items.findIndex(item => item.productId === productId);
    
    if (itemIndex > -1) {
      if (quantity <= 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = quantity;
      }
    }
    
    await kvStore.set(`cart:${user.id}`, cart);
    
    return c.json({ 
      success: true, 
      message: "Carrito actualizado",
      cart 
    });
  } catch (error) {
    console.error("Error actualizando carrito:", error);
    return c.json({ error: "Error actualizando carrito" }, 500);
  }
});

// Limpiar carrito
app.delete("/make-server-a5d98d2d/cart", requireAuth, async (c) => {
  try {
    const user = c.get("user");
    await kvStore.set(`cart:${user.id}`, { items: [] });
    
    return c.json({ 
      success: true, 
      message: "Carrito limpiado" 
    });
  } catch (error) {
    console.error("Error limpiando carrito:", error);
    return c.json({ error: "Error limpiando carrito" }, 500);
  }
});

// Salud del servidor
app.get("/make-server-a5d98d2d/health", (c) => {
  return c.json({ status: "OK", timestamp: new Date().toISOString() });
});

serve(app.fetch);