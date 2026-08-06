/**
 * storage.js
 * Capa de acceso a datos sobre LocalStorage.
 * Centraliza TODAS las lecturas/escrituras para que el resto de módulos
 * nunca toquen `localStorage` directamente (principio de responsabilidad única).
 */

const STORAGE_KEYS = {
  SESSION: 'sneakerstore_session',
  PRODUCTS: 'sneakerstore_products',
  SALES: 'sneakerstore_sales',
  SALE_SEQUENCE: 'sneakerstore_sale_sequence',
  PRODUCT_SEQUENCE: 'sneakerstore_product_sequence'
};

const ITBIS_RATE = 0.18; // 18% - Impuesto sobre Transferencia de Bienes Industrializados y Servicios (RD)

/* -------------------------------------------------------------------- */
/* Utilidades internas de lectura/escritura                             */
/* -------------------------------------------------------------------- */

function readCollection(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error(`Error leyendo la clave "${key}" de LocalStorage:`, error);
    return [];
  }
}

function writeCollection(key, collection) {
  try {
    localStorage.setItem(key, JSON.stringify(collection));
    return true;
  } catch (error) {
    console.error(`Error escribiendo la clave "${key}" en LocalStorage:`, error);
    return false;
  }
}

function nextSequence(sequenceKey) {
  const current = parseInt(localStorage.getItem(sequenceKey) || '0', 10);
  const next = current + 1;
  localStorage.setItem(sequenceKey, String(next));
  return next;
}

/* -------------------------------------------------------------------- */
/* Sesión / Autenticación                                               */
/* -------------------------------------------------------------------- */

const SessionStorageService = {
  /**
   * Credenciales fijas de la aplicación (requisito del proyecto académico).
   * En un sistema real estarían hasheadas y validadas en un backend.
   */
  VALID_CREDENTIALS: {
    username: 'admin',
    password: '1234'
  },

  login(username, password) {
    const session = {
      username,
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    return session;
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  getSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  },

  isAuthenticated() {
    return this.getSession() !== null;
  }
};

/* -------------------------------------------------------------------- */
/* Productos (Tenis)                                                    */
/* -------------------------------------------------------------------- */

const ProductStorageService = {
  SEED_PRODUCTS: [
    {
      brand: 'Nike',
      model: 'Air Max 270',
      category: 'Running',
      color: 'Negro/Blanco',
      size: 42,
      price: 5999.0,
      quantity: 15,
      description: 'Amortiguación visible Air Max para máximo confort en cada pisada.',
      image: 'images/sneaker-1.svg'
    },
    {
      brand: 'Adidas',
      model: 'Ultraboost 22',
      category: 'Running',
      color: 'Blanco',
      size: 41,
      price: 7499.0,
      quantity: 10,
      description: 'Suela Boost con retorno de energía y upper Primeknit transpirable.',
      image: 'images/sneaker-2.svg'
    },
    {
      brand: 'Nike',
      model: 'Air Force 1',
      category: 'Casual',
      color: 'Blanco',
      size: 40,
      price: 4599.0,
      quantity: 25,
      description: 'El clásico atemporal, cuero premium y silueta icónica.',
      image: 'images/sneaker-3.svg'
    },
    {
      brand: 'Adidas',
      model: 'Superstar',
      category: 'Casual',
      color: 'Blanco/Negro',
      size: 39,
      price: 3999.0,
      quantity: 20,
      description: 'La icónica punta de concha, un ícono del streetwear desde 1969.',
      image: 'images/sneaker-4.svg'
    },
    {
      brand: 'Puma',
      model: 'RS-X',
      category: 'Lifestyle',
      color: 'Multicolor',
      size: 43,
      price: 4299.0,
      quantity: 12,
      description: 'Diseño chunky retro-futurista con máxima comodidad.',
      image: 'images/sneaker-5.svg'
    },
    {
      brand: 'New Balance',
      model: '574',
      category: 'Lifestyle',
      color: 'Gris',
      size: 42,
      price: 3799.0,
      quantity: 18,
      description: 'Un clásico versátil que combina nostalgia y comodidad moderna.',
      image: 'images/sneaker-6.svg'
    }
  ],

  seedIfEmpty() {
    const existing = readCollection(STORAGE_KEYS.PRODUCTS);
    if (existing.length > 0) return;

    const now = new Date().toISOString();
    const seeded = this.SEED_PRODUCTS.map((item) => ({
      id: nextSequence(STORAGE_KEYS.PRODUCT_SEQUENCE),
      ...item,
      createdAt: now
    }));
    writeCollection(STORAGE_KEYS.PRODUCTS, seeded);
  },

  getAll() {
    return readCollection(STORAGE_KEYS.PRODUCTS);
  },

  getById(id) {
    const numericId = Number(id);
    return this.getAll().find((product) => product.id === numericId) || null;
  },

  create(productData) {
    const products = this.getAll();
    const newProduct = {
      id: nextSequence(STORAGE_KEYS.PRODUCT_SEQUENCE),
      brand: productData.brand,
      model: productData.model,
      category: productData.category,
      color: productData.color,
      size: Number(productData.size),
      price: Number(productData.price),
      quantity: Number(productData.quantity),
      description: productData.description,
      image: productData.image || 'images/sneaker-placeholder.svg',
      createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    writeCollection(STORAGE_KEYS.PRODUCTS, products);
    return newProduct;
  },

  update(id, productData) {
    const products = this.getAll();
    const numericId = Number(id);
    const index = products.findIndex((product) => product.id === numericId);
    if (index === -1) return null;

    products[index] = {
      ...products[index],
      brand: productData.brand,
      model: productData.model,
      category: productData.category,
      color: productData.color,
      size: Number(productData.size),
      price: Number(productData.price),
      quantity: Number(productData.quantity),
      description: productData.description,
      image: productData.image || products[index].image
    };
    writeCollection(STORAGE_KEYS.PRODUCTS, products);
    return products[index];
  },

  delete(id) {
    const products = this.getAll();
    const numericId = Number(id);
    const filtered = products.filter((product) => product.id !== numericId);
    const wasDeleted = filtered.length !== products.length;
    if (wasDeleted) {
      writeCollection(STORAGE_KEYS.PRODUCTS, filtered);
    }
    return wasDeleted;
  },

  /**
   * Descuenta cantidad del inventario de un producto (usado por el módulo de ventas).
   * Retorna false si no hay stock suficiente.
   */
  decrementStock(id, quantity) {
    const products = this.getAll();
    const numericId = Number(id);
    const index = products.findIndex((product) => product.id === numericId);
    if (index === -1) return false;
    if (products[index].quantity < quantity) return false;

    products[index].quantity -= quantity;
    writeCollection(STORAGE_KEYS.PRODUCTS, products);
    return true;
  },

  search(term) {
    const normalized = (term || '').trim().toLowerCase();
    if (!normalized) return this.getAll();
    return this.getAll().filter((product) =>
      [product.brand, product.model, product.category, product.color]
        .join(' ')
        .toLowerCase()
        .includes(normalized)
    );
  },

  filter({ category, brand, minPrice, maxPrice } = {}) {
    return this.getAll().filter((product) => {
      if (category && product.category !== category) return false;
      if (brand && product.brand !== brand) return false;
      if (minPrice !== undefined && minPrice !== '' && product.price < Number(minPrice)) return false;
      if (maxPrice !== undefined && maxPrice !== '' && product.price > Number(maxPrice)) return false;
      return true;
    });
  },

  sort(products, sortBy) {
    const sorted = [...products];
    switch (sortBy) {
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'name-asc':
        return sorted.sort((a, b) => a.model.localeCompare(b.model));
      case 'name-desc':
        return sorted.sort((a, b) => b.model.localeCompare(a.model));
      case 'stock-asc':
        return sorted.sort((a, b) => a.quantity - b.quantity);
      case 'stock-desc':
        return sorted.sort((a, b) => b.quantity - a.quantity);
      default:
        return sorted;
    }
  },

  getTotalUnitsInStock() {
    return this.getAll().reduce((total, product) => total + product.quantity, 0);
  },

  getInventoryValue() {
    return this.getAll().reduce((total, product) => total + product.quantity * product.price, 0);
  },

  getDistinctCategories() {
    return [...new Set(this.getAll().map((product) => product.category))];
  },

  getDistinctBrands() {
    return [...new Set(this.getAll().map((product) => product.brand))];
  }
};

/* -------------------------------------------------------------------- */
/* Ventas                                                                */
/* -------------------------------------------------------------------- */

const SalesStorageService = {
  getAll() {
    return readCollection(STORAGE_KEYS.SALES);
  },

  getById(id) {
    const numericId = Number(id);
    return this.getAll().find((sale) => sale.id === numericId) || null;
  },

  /**
   * Registra una venta. Esta operación es "todo o nada": valida stock,
   * descuenta inventario y persiste la venta. Si algo falla, no se
   * modifica ningún dato.
   */
  create({ customer, productId, quantity }) {
    const product = ProductStorageService.getById(productId);
    if (!product) {
      return { success: false, message: 'El producto seleccionado no existe.' };
    }
    if (quantity <= 0) {
      return { success: false, message: 'La cantidad debe ser mayor que cero.' };
    }
    if (product.quantity < quantity) {
      return {
        success: false,
        message: `Stock insuficiente. Disponible: ${product.quantity} unidad(es).`
      };
    }

    const decremented = ProductStorageService.decrementStock(product.id, quantity);
    if (!decremented) {
      return { success: false, message: 'No fue posible actualizar el inventario.' };
    }

    const unitPrice = product.price;
    const subtotal = unitPrice * quantity;
    const itbis = subtotal * ITBIS_RATE;
    const total = subtotal + itbis;

    const sale = {
      id: nextSequence(STORAGE_KEYS.SALE_SEQUENCE),
      saleNumber: `VTA-${String(nextSequence(STORAGE_KEYS.SALE_SEQUENCE) - 1).padStart(5, '0')}`,
      customer,
      date: new Date().toISOString(),
      productId: product.id,
      productName: `${product.brand} ${product.model}`,
      quantity,
      unitPrice,
      subtotal,
      itbis,
      total
    };

    const sales = this.getAll();
    sales.push(sale);
    writeCollection(STORAGE_KEYS.SALES, sales);

    return { success: true, sale };
  },

  getTotalSalesCount() {
    return this.getAll().length;
  },

  getTotalRevenue() {
    return this.getAll().reduce((total, sale) => total + sale.total, 0);
  },

  getLatest(count = 5) {
    return [...this.getAll()]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, count);
  }
};

/* -------------------------------------------------------------------- */
/* Inicialización global                                                */
/* -------------------------------------------------------------------- */

const StorageService = {
  KEYS: STORAGE_KEYS,
  ITBIS_RATE,
  session: SessionStorageService,
  products: ProductStorageService,
  sales: SalesStorageService,

  init() {
    this.products.seedIfEmpty();
  }
};
