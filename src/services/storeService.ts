import {
  Product,
  CartItem,
  Order,
  DiscountCode,
  StoreSettings,
  CustomerUser,
  ShippingMethod,
  ShippingAddress,
  OrderStatus,
  AuditLog
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_DISCOUNTS,
  INITIAL_SETTINGS,
  INITIAL_USER
} from '../data/seedData';

const STORAGE_KEYS = {
  PRODUCTS: 'aurelia_products_v4',
  ORDERS: 'aurelia_orders_v1',
  DISCOUNTS: 'aurelia_discounts_v1',
  SETTINGS: 'aurelia_settings_v1',
  USER: 'aurelia_user_v1',
  AUDIT: 'aurelia_audit_v1',
  WISHLIST: 'aurelia_wishlist_v1'
};

export const AVAILABLE_SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: 'standard',
    name: 'Insured White Glove Courier',
    description: 'Direct courier delivery with delicate uncrating and climate custody',
    price: 0, // Complimentary on orders above threshold
    estimatedDelivery: '3–5 business days',
    freeThreshold: 350
  },
  {
    id: 'express',
    name: 'Air Express Priority',
    description: 'Next-flight priority courier with expedited customs dispatch',
    price: 45,
    estimatedDelivery: '1–2 business days'
  },
  {
    id: 'white-glove',
    name: 'Private Atelier Placement & Installation',
    description: 'Scheduled interior placement, full assembly, and packaging disposal',
    price: 150,
    estimatedDelivery: 'By appointment'
  }
];

class StoreService {
  private getStorage<T>(key: string, fallback: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return fallback;
      return JSON.parse(data) as T;
    } catch (e) {
      console.warn(`Error reading from localStorage key ${key}:`, e);
      return fallback;
    }
  }

  private setStorage<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error(`Error saving to localStorage key ${key}:`, e);
    }
  }

  // --- AUDIT LOGS ---
  logAction(actor: string, action: string, details: string): void {
    const logs = this.getAuditLogs();
    const newLog: AuditLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      actor,
      action,
      details
    };
    logs.unshift(newLog);
    this.setStorage(STORAGE_KEYS.AUDIT, logs.slice(0, 100));
  }

  getAuditLogs(): AuditLog[] {
    return this.getStorage<AuditLog[]>(STORAGE_KEYS.AUDIT, [
      {
        id: 'log-init',
        timestamp: new Date().toISOString(),
        actor: 'System',
        action: 'STORE_INITIALIZED',
        details: 'Atelier catalog and inventory database loaded.'
      }
    ]);
  }

  // --- PRODUCTS ---
  getProducts(): Product[] {
    const products = this.getStorage<Product[]>(STORAGE_KEYS.PRODUCTS, []);
    if (!products || products.length < 100 || (products[1] && products[1].images[0] === products[0].images[0])) {
      this.setStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
      return INITIAL_PRODUCTS;
    }
    return products;
  }

  getProductById(id: string): Product | undefined {
    return this.getProducts().find(p => p.id === id);
  }

  getProductBySlug(slug: string): Product | undefined {
    return this.getProducts().find(p => p.slug === slug);
  }

  saveProduct(product: Product): Product {
    const products = this.getProducts();
    const existingIndex = products.findIndex(p => p.id === product.id);
    const updatedProduct = {
      ...product,
      updatedAt: new Date().toISOString()
    };

    if (existingIndex >= 0) {
      products[existingIndex] = updatedProduct;
      this.logAction('Staff', 'PRODUCT_UPDATED', `Updated product: ${product.name} (${product.sku})`);
    } else {
      products.unshift(updatedProduct);
      this.logAction('Staff', 'PRODUCT_CREATED', `Created new product: ${product.name} (${product.sku})`);
    }

    this.setStorage(STORAGE_KEYS.PRODUCTS, products);
    return updatedProduct;
  }

  deleteProduct(id: string): boolean {
    const products = this.getProducts();
    const prod = products.find(p => p.id === id);
    const filtered = products.filter(p => p.id !== id);
    this.setStorage(STORAGE_KEYS.PRODUCTS, filtered);
    if (prod) {
      this.logAction('Staff', 'PRODUCT_DELETED', `Deleted product: ${prod.name}`);
    }
    return true;
  }

  // --- DISCOUNTS ---
  getDiscounts(): DiscountCode[] {
    return this.getStorage<DiscountCode[]>(STORAGE_KEYS.DISCOUNTS, INITIAL_DISCOUNTS);
  }

  getDiscountByCode(code: string): DiscountCode | undefined {
    const cleaned = code.trim().toUpperCase();
    return this.getDiscounts().find(d => d.code.toUpperCase() === cleaned && d.active);
  }

  saveDiscount(discount: DiscountCode): void {
    const discounts = this.getDiscounts();
    const existingIndex = discounts.findIndex(d => d.code.toUpperCase() === discount.code.toUpperCase());
    if (existingIndex >= 0) {
      discounts[existingIndex] = discount;
    } else {
      discounts.unshift(discount);
    }
    this.setStorage(STORAGE_KEYS.DISCOUNTS, discounts);
    this.logAction('Staff', 'DISCOUNT_SAVED', `Saved promotion code: ${discount.code}`);
  }

  // --- SETTINGS ---
  getSettings(): StoreSettings {
    return this.getStorage<StoreSettings>(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
  }

  saveSettings(settings: StoreSettings): void {
    this.setStorage(STORAGE_KEYS.SETTINGS, settings);
    this.logAction('Staff', 'SETTINGS_UPDATED', `Updated store configuration & policy parameters.`);
  }

  // --- USER / CUSTOMER ---
  getUser(): CustomerUser {
    return this.getStorage<CustomerUser>(STORAGE_KEYS.USER, INITIAL_USER);
  }

  saveUser(user: CustomerUser): void {
    this.setStorage(STORAGE_KEYS.USER, user);
  }

  // --- ORDER CALCULATION (Authoritative Server-side Logic) ---
  calculateOrder(
    items: CartItem[],
    discountCodeStr?: string,
    shippingMethodId: string = 'standard'
  ): {
    subtotal: number;
    discountAmount: number;
    shippingCost: number;
    taxAmount: number;
    total: number;
    appliedDiscount?: DiscountCode;
    shippingMethod: ShippingMethod;
    error?: string;
  } {
    const products = this.getProducts();
    const settings = this.getSettings();

    // 1. Calculate authoritative subtotal
    let subtotal = 0;
    for (const item of items) {
      const liveProduct = products.find(p => p.id === item.productId);
      if (!liveProduct) {
        // Fallback to item price if custom
        subtotal += item.price * item.quantity;
        continue;
      }
      const liveVariant = liveProduct.variants.find(v => v.id === item.variantId);
      const unitPrice = liveVariant ? liveVariant.price : liveProduct.price;
      subtotal += unitPrice * item.quantity;
    }

    // 2. Validate and calculate discount
    let discountAmount = 0;
    let appliedDiscount: DiscountCode | undefined;

    if (discountCodeStr) {
      const disc = this.getDiscountByCode(discountCodeStr);
      if (disc) {
        if (disc.minOrderAmount && subtotal < disc.minOrderAmount) {
          // Condition not met
        } else {
          appliedDiscount = disc;
          if (disc.type === 'percentage') {
            discountAmount = Math.round((subtotal * (disc.value / 100)) * 100) / 100;
          } else {
            discountAmount = Math.min(disc.value, subtotal);
          }
        }
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);

    // 3. Shipping
    let shippingMethod = AVAILABLE_SHIPPING_METHODS.find(m => m.id === shippingMethodId) || AVAILABLE_SHIPPING_METHODS[0];
    let shippingCost = shippingMethod.price;
    if (shippingMethod.id === 'standard') {
      if (subtotal >= settings.freeShippingThreshold) {
        shippingCost = 0;
      } else {
        shippingCost = 25; // Standard base shipping if under threshold
      }
    }

    // 4. Tax calculation
    const taxAmount = Math.round((discountedSubtotal * settings.taxRate) * 100) / 100;

    // 5. Authoritative Total
    const total = Math.round((discountedSubtotal + shippingCost + taxAmount) * 100) / 100;

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      discountAmount,
      shippingCost,
      taxAmount,
      total,
      appliedDiscount,
      shippingMethod
    };
  }

  // --- ORDERS ---
  getOrders(): Order[] {
    return this.getStorage<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  }

  getOrderById(id: string): Order | undefined {
    return this.getOrders().find(o => o.id === id || o.orderNumber === id);
  }

  createOrder(params: {
    items: CartItem[];
    shippingAddress: ShippingAddress;
    shippingMethodId: string;
    discountCodeStr?: string;
    paymentMethod: 'card' | 'bank_wire' | 'cash_on_delivery';
    customerNotes?: string;
  }): { success: boolean; order?: Order; error?: string } {
    if (!params.items || params.items.length === 0) {
      return { success: false, error: 'Cannot create order with an empty shopping bag.' };
    }

    const products = this.getProducts();

    // Verify stock availability
    for (const item of params.items) {
      const prod = products.find(p => p.id === item.productId);
      if (!prod) {
        return { success: false, error: `Product ${item.productName} is currently unavailable.` };
      }
      const variant = prod.variants.find(v => v.id === item.variantId);
      const availableStock = variant ? variant.inventoryQuantity : prod.inventoryQuantity;
      if (availableStock < item.quantity) {
        return {
          success: false,
          error: `Insufficient inventory for ${item.productName} (${item.variantName}). Only ${availableStock} in stock.`
        };
      }
    }

    // Calculate authoritative totals
    const calc = this.calculateOrder(params.items, params.discountCodeStr, params.shippingMethodId);

    // Decrement stock in database
    for (const item of params.items) {
      const prodIndex = products.findIndex(p => p.id === item.productId);
      if (prodIndex >= 0) {
        const prod = products[prodIndex];
        const varIndex = prod.variants.findIndex(v => v.id === item.variantId);
        if (varIndex >= 0) {
          prod.variants[varIndex].inventoryQuantity = Math.max(0, prod.variants[varIndex].inventoryQuantity - item.quantity);
          prod.variants[varIndex].inStock = prod.variants[varIndex].inventoryQuantity > 0;
        }
        prod.inventoryQuantity = prod.variants.reduce((acc, v) => acc + v.inventoryQuantity, 0);
        products[prodIndex] = prod;
      }
    }
    this.setStorage(STORAGE_KEYS.PRODUCTS, products);

    // Increment discount usage if used
    if (calc.appliedDiscount) {
      const discounts = this.getDiscounts();
      const dIndex = discounts.findIndex(d => d.code === calc.appliedDiscount!.code);
      if (dIndex >= 0) {
        discounts[dIndex].timesUsed += 1;
        this.setStorage(STORAGE_KEYS.DISCOUNTS, discounts);
      }
    }

    // Generate Order Number
    const orderNum = 'AUR-' + Math.floor(10000 + Math.random() * 90000);
    const orderId = 'ord-' + Date.now();
    const nowIso = new Date().toISOString();

    const newOrder: Order = {
      id: orderId,
      orderNumber: orderNum,
      createdAt: nowIso,
      customer: {
        name: params.shippingAddress.fullName,
        email: params.shippingAddress.email,
        phone: params.shippingAddress.phone
      },
      shippingAddress: params.shippingAddress,
      shippingMethod: calc.shippingMethod,
      items: params.items,
      subtotal: calc.subtotal,
      discountAmount: calc.discountAmount,
      discountCode: calc.appliedDiscount ? calc.appliedDiscount.code : undefined,
      shippingCost: calc.shippingCost,
      taxAmount: calc.taxAmount,
      total: calc.total,
      paymentMethod: params.paymentMethod,
      paymentStatus: params.paymentMethod === 'bank_wire' ? 'pending' : 'paid',
      orderStatus: 'paid',
      timeline: [
        {
          status: 'paid',
          date: nowIso,
          note: `Order confirmed via ${params.paymentMethod === 'card' ? 'Encrypted Card Payment' : 'Verified Checkout'}.`
        }
      ],
      adminNotes: params.customerNotes || ''
    };

    const orders = this.getOrders();
    orders.unshift(newOrder);
    this.setStorage(STORAGE_KEYS.ORDERS, orders);

    this.logAction(
      params.shippingAddress.email,
      'ORDER_PLACED',
      `Placed order ${orderNum} totaling $${calc.total.toFixed(2)} (${params.items.length} items)`
    );

    return { success: true, order: newOrder };
  }

  updateOrderStatus(orderId: string, status: OrderStatus, trackingNumber?: string, note?: string): boolean {
    const orders = this.getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) return false;

    const order = orders[orderIndex];
    order.orderStatus = status;
    if (trackingNumber) {
      order.trackingNumber = trackingNumber;
      order.carrier = order.carrier || 'DHL Express';
    }
    order.timeline.push({
      status,
      date: new Date().toISOString(),
      note: note || `Order status updated to ${status}.`
    });

    orders[orderIndex] = order;
    this.setStorage(STORAGE_KEYS.ORDERS, orders);
    this.logAction('Staff', 'ORDER_STATUS_UPDATED', `Order ${order.orderNumber} updated to ${status}`);
    return true;
  }

  refundOrder(orderId: string, reason: string): boolean {
    const orders = this.getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) return false;

    const order = orders[orderIndex];
    order.paymentStatus = 'refunded';
    order.orderStatus = 'refunded';
    order.timeline.push({
      status: 'refunded',
      date: new Date().toISOString(),
      note: `Payment refunded: ${reason}`
    });

    // Restock items
    const products = this.getProducts();
    for (const item of order.items) {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        const v = prod.variants.find(varItem => varItem.id === item.variantId);
        if (v) {
          v.inventoryQuantity += item.quantity;
          v.inStock = true;
        }
        prod.inventoryQuantity += item.quantity;
      }
    }
    this.setStorage(STORAGE_KEYS.PRODUCTS, products);

    orders[orderIndex] = order;
    this.setStorage(STORAGE_KEYS.ORDERS, orders);
    this.logAction('Staff', 'ORDER_REFUNDED', `Order ${order.orderNumber} refunded: ${reason}`);
    return true;
  }
}

export const storeService = new StoreService();
