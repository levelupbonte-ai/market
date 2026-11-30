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
  AuditLog,
  LocalAccountRecord
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_DISCOUNTS,
  INITIAL_SETTINGS,
  INITIAL_USER
} from '../data/seedData';

const STORAGE_KEYS = {
  PRODUCTS: 'aurelia_products_v6',
  ORDERS: 'aurelia_orders_v1',
  DISCOUNTS: 'aurelia_discounts_v1',
  SETTINGS: 'aurelia_settings_v1',
  USER: 'aurelia_user_v1',
  AUDIT: 'aurelia_audit_v1',
  WISHLIST: 'aurelia_wishlist_v1',
  LOCAL_ACCOUNTS: 'aurelia_local_accounts_v1',
  ACTIVE_SESSION: 'aurelia_active_session_v1'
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
    if (!products || products.length < 250 || (products[1] && products[1].images[0] === products[0].images[0])) {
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

  // --- USER / CUSTOMER & LOCAL SESSION AUTH ---
  getGuestUser(): CustomerUser {
    return {
      id: 'guest',
      email: 'visiteur@session-locale.local',
      fullName: 'Visiteur',
      role: 'customer',
      savedAddresses: [],
      wishlistIds: [],
      createdAt: new Date().toISOString()
    };
  }

  getUser(): CustomerUser {
    const active = this.getActiveSessionUser();
    if (active) return active;
    return this.getGuestUser();
  }

  saveUser(user: CustomerUser): void {
    this.setStorage(STORAGE_KEYS.USER, user);
  }

  private async hashPassword(password: string, salt: string): Promise<string> {
    const data = new TextEncoder().encode(`${salt}:${password}`);
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Fallback deterministic non-plaintext digest if subtle crypto unavailable
    let h1 = 0xdeadbeef ^ salt.length;
    let h2 = 0x41c6ce57 ^ password.length;
    for (let i = 0; i < data.length; i++) {
      h1 = Math.imul(h1 ^ data[i], 2654435761);
      h2 = Math.imul(h2 ^ data[i], 1597334677);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  private generateSalt(): string {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const arr = new Uint8Array(16);
      crypto.getRandomValues(arr);
      return Array.from(arr)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return Date.now().toString(16) + Math.random().toString(16).slice(2);
  }

  getLocalAccounts(): LocalAccountRecord[] {
    return this.getStorage<LocalAccountRecord[]>(STORAGE_KEYS.LOCAL_ACCOUNTS, []);
  }

  getActiveSessionUser(): CustomerUser | null {
    try {
      const rawSession = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION) || sessionStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION);
      if (!rawSession) return null;
      const parsed = JSON.parse(rawSession) as { accountId: string };
      if (!parsed?.accountId) return null;

      if (parsed.accountId === INITIAL_USER.id) {
        return this.getStorage<CustomerUser>(STORAGE_KEYS.USER, INITIAL_USER);
      }

      const accounts = this.getLocalAccounts();
      const found = accounts.find(a => a.id === parsed.accountId);
      if (!found) return null;

      return {
        id: found.id,
        email: found.email,
        fullName: found.fullName,
        role: 'customer',
        savedAddresses: found.savedAddresses,
        wishlistIds: found.wishlistIds,
        createdAt: found.createdAt
      };
    } catch {
      return null;
    }
  }

  async registerLocalAccount(params: {
    fullName: string;
    email: string;
    password: string;
    rememberMe?: boolean;
  }): Promise<{ success: boolean; user?: CustomerUser; error?: string }> {
    const cleanName = params.fullName.trim();
    const cleanEmail = params.email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return { success: false, error: 'Veuillez entrer votre nom complet (minimum 2 caractères).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, error: 'Veuillez entrer une adresse e-mail valide.' };
    }
    if (params.password.length < 6) {
      return { success: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' };
    }

    const accounts = this.getLocalAccounts();
    if (accounts.some(a => a.email.toLowerCase() === cleanEmail) || cleanEmail === INITIAL_USER.email.toLowerCase()) {
      return { success: false, error: 'Un compte local existe déjà avec cette adresse e-mail. Connectez-vous.' };
    }

    const salt = this.generateSalt();
    const passwordHash = await this.hashPassword(params.password, salt);
    const id = 'local-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const createdAt = new Date().toISOString();

    const record: LocalAccountRecord = {
      id,
      email: cleanEmail,
      fullName: cleanName,
      role: 'customer',
      passwordHash,
      salt,
      savedAddresses: [],
      wishlistIds: [],
      createdAt
    };

    accounts.unshift(record);
    this.setStorage(STORAGE_KEYS.LOCAL_ACCOUNTS, accounts);
    this.persistActiveSession(id, params.rememberMe !== false);

    const customerUser: CustomerUser = {
      id: record.id,
      email: record.email,
      fullName: record.fullName,
      role: 'customer',
      savedAddresses: [],
      wishlistIds: [],
      createdAt: record.createdAt
    };

    this.logAction(cleanEmail, 'LOCAL_ACCOUNT_CREATED', `Local browser account created for ${cleanName}`);
    return { success: true, user: customerUser };
  }

  async loginLocalAccount(params: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }): Promise<{ success: boolean; user?: CustomerUser; error?: string }> {
    const cleanEmail = params.email.trim().toLowerCase();
    const accounts = this.getLocalAccounts();
    const found = accounts.find(a => a.email.toLowerCase() === cleanEmail);

    if (!found) {
      return { success: false, error: 'Aucun compte local trouvé pour cette adresse e-mail.' };
    }

    const computedHash = await this.hashPassword(params.password, found.salt);
    if (computedHash !== found.passwordHash) {
      return { success: false, error: 'Mot de passe incorrect pour ce compte local.' };
    }

    this.persistActiveSession(found.id, params.rememberMe !== false);
    const customerUser: CustomerUser = {
      id: found.id,
      email: found.email,
      fullName: found.fullName,
      role: 'customer',
      savedAddresses: found.savedAddresses,
      wishlistIds: found.wishlistIds,
      createdAt: found.createdAt
    };

    this.logAction(cleanEmail, 'LOCAL_SESSION_LOGIN', `Signed into local session as ${found.fullName}`);
    return { success: true, user: customerUser };
  }

  loginDemoAccount(rememberMe = true): CustomerUser {
    this.persistActiveSession(INITIAL_USER.id, rememberMe);
    return this.getStorage<CustomerUser>(STORAGE_KEYS.USER, INITIAL_USER);
  }

  logoutLocalAccount(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
      sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
    } catch {
      // ignore
    }
  }

  private persistActiveSession(accountId: string, rememberMe: boolean): void {
    const payload = JSON.stringify({ accountId, startedAt: new Date().toISOString() });
    try {
      if (rememberMe) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, payload);
        sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
      } else {
        sessionStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, payload);
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
      }
    } catch {
      // ignore storage errors
    }
  }

  addAccountAddress(accountId: string, address: ShippingAddress): CustomerUser | null {
    if (accountId === INITIAL_USER.id) {
      const demoUser = this.getStorage<CustomerUser>(STORAGE_KEYS.USER, INITIAL_USER);
      const updated = { ...demoUser, savedAddresses: [address, ...demoUser.savedAddresses] };
      this.saveUser(updated);
      return updated;
    }

    const accounts = this.getLocalAccounts();
    const idx = accounts.findIndex(a => a.id === accountId);
    if (idx === -1) return null;

    accounts[idx] = {
      ...accounts[idx],
      savedAddresses: [address, ...accounts[idx].savedAddresses]
    };
    this.setStorage(STORAGE_KEYS.LOCAL_ACCOUNTS, accounts);
    return {
      id: accounts[idx].id,
      email: accounts[idx].email,
      fullName: accounts[idx].fullName,
      role: 'customer',
      savedAddresses: accounts[idx].savedAddresses,
      wishlistIds: accounts[idx].wishlistIds,
      createdAt: accounts[idx].createdAt
    };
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
    customerId?: string;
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
        id: params.customerId,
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
