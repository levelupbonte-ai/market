import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Product,
  ProductVariant,
  CartItem,
  Order,
  DiscountCode,
  StoreSettings,
  CustomerUser,
  ShippingMethod
} from '../types';
import { storeService, AVAILABLE_SHIPPING_METHODS } from '../services/storeService';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  title: string;
  message?: string;
}

export type AppView = 'home' | 'catalog' | 'product-detail' | 'checkout' | 'account' | 'admin' | 'order-confirmation';

interface StoreContextType {
  products: Product[];
  orders: Order[];
  discounts: DiscountCode[];
  settings: StoreSettings;
  user: CustomerUser;
  cart: CartItem[];
  wishlist: string[];
  appliedDiscount: DiscountCode | null;
  selectedShippingMethod: ShippingMethod;
  currentView: AppView;
  selectedProduct: Product | null;
  lastConfirmedOrder: Order | null;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isAccountModalOpen: boolean;
  isPoliciesModalOpen: boolean;
  activePolicy: 'shipping' | 'returns' | 'privacy' | 'terms';
  adminRole: 'owner' | 'admin' | 'inventory' | 'support';
  toasts: ToastMessage[];

  // Actions
  setCurrentView: (view: AppView) => void;
  openProductDetail: (product: Product) => void;
  setIsCartOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  setIsAccountModalOpen: (open: boolean) => void;
  openPolicyModal: (policy: 'shipping' | 'returns' | 'privacy' | 'terms') => void;
  closePolicyModal: () => void;
  setAdminRole: (role: 'owner' | 'admin' | 'inventory' | 'support') => void;
  
  // Cart Actions
  addToCart: (product: Product, variant: ProductVariant, quantity?: number) => void;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  setSelectedShippingMethod: (method: ShippingMethod) => void;
  applyDiscountCode: (code: string) => { success: boolean; message: string };
  removeDiscountCode: () => void;
  
  // Wishlist Actions
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Checkout & Order Actions
  processCheckout: (params: {
    shippingAddress: any;
    shippingMethodId: string;
    paymentMethod: 'card' | 'bank_wire' | 'cash_on_delivery';
    customerNotes?: string;
  }) => { success: boolean; order?: Order; error?: string };

  // Admin Actions
  refreshProducts: () => void;
  refreshOrders: () => void;
  refreshSettings: () => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (orderId: string, status: any, trackingNumber?: string, note?: string) => void;
  refundOrder: (orderId: string, reason: string) => void;
  saveStoreSettings: (settings: StoreSettings) => void;
  createDiscount: (discount: DiscountCode) => void;

  // Calculations
  cartCount: number;
  cartCalculations: {
    subtotal: number;
    discountAmount: number;
    shippingCost: number;
    taxAmount: number;
    total: number;
  };

  showToast: (title: string, message?: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(() => storeService.getSettings());
  const [user, setUser] = useState<CustomerUser>(() => storeService.getUser());
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('aurelia_cart_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('aurelia_wishlist_ids');
      return saved ? JSON.parse(saved) : ['prod-002', 'prod-003'];
    } catch {
      return ['prod-002', 'prod-003'];
    }
  });

  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCode | null>(null);
  const [selectedShippingMethod, setSelectedShippingMethod] = useState<ShippingMethod>(AVAILABLE_SHIPPING_METHODS[0]);
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<Order | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isPoliciesModalOpen, setIsPoliciesModalOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<'shipping' | 'returns' | 'privacy' | 'terms'>('shipping');
  const [adminRole, setAdminRole] = useState<'owner' | 'admin' | 'inventory' | 'support'>('owner');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Initial load
  useEffect(() => {
    refreshProducts();
    refreshOrders();
    setDiscounts(storeService.getDiscounts());
    setSettings(storeService.getSettings());
    setUser(storeService.getUser());
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('aurelia_cart_items', JSON.stringify(cart));
  }, [cart]);

  // Save wishlist to localStorage
  useEffect(() => {
    localStorage.setItem('aurelia_wishlist_ids', JSON.stringify(wishlist));
  }, [wishlist]);

  const showToast = (title: string, message?: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const refreshProducts = () => {
    setProducts(storeService.getProducts());
  };

  const refreshOrders = () => {
    setOrders(storeService.getOrders());
  };

  const refreshSettings = () => {
    setSettings(storeService.getSettings());
  };

  const openProductDetail = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPolicyModal = (policy: 'shipping' | 'returns' | 'privacy' | 'terms') => {
    setActivePolicy(policy);
    setIsPoliciesModalOpen(true);
  };

  const closePolicyModal = () => {
    setIsPoliciesModalOpen(false);
  };

  // Cart Management
  const addToCart = (product: Product, variant: ProductVariant, quantity = 1) => {
    if (variant.inventoryQuantity <= 0) {
      showToast('Unavailable', 'This item variant is currently out of stock.', 'error');
      return;
    }

    setCart(prev => {
      const existingIndex = prev.findIndex(
        item => item.productId === product.id && item.variantId === variant.id
      );

      if (existingIndex >= 0) {
        const updated = [...prev];
        const newQty = Math.min(
          variant.inventoryQuantity,
          updated[existingIndex].quantity + quantity
        );
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty
        };
        return updated;
      } else {
        const newItem: CartItem = {
          productId: product.id,
          variantId: variant.id,
          productName: product.name,
          variantName: variant.name,
          price: variant.price,
          quantity: Math.min(quantity, variant.inventoryQuantity),
          image: variant.image || product.images[0],
          sku: variant.sku,
          category: product.category,
          maxStock: variant.inventoryQuantity
        };
        return [...prev, newItem];
      }
    });

    showToast('Added to Bag', `${product.name} (${variant.name}) has been placed in your shopping bag.`, 'success');
    setIsCartOpen(true);
  };

  const updateCartQuantity = (productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }

    setCart(prev =>
      prev.map(item => {
        if (item.productId === productId && item.variantId === variantId) {
          const clamped = Math.min(quantity, item.maxStock);
          return { ...item, quantity: clamped };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setCart(prev => prev.filter(item => !(item.productId === productId && item.variantId === variantId)));
    showToast('Item Removed', 'Removed item from shopping bag.', 'info');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedDiscount(null);
  };

  const applyDiscountCode = (code: string) => {
    const found = storeService.getDiscountByCode(code);
    if (!found) {
      return { success: false, message: 'Invalid or expired promotional code.' };
    }
    const calcs = storeService.calculateOrder(cart, found.code, selectedShippingMethod.id);
    if (found.minOrderAmount && calcs.subtotal < found.minOrderAmount) {
      return {
        success: false,
        message: `Requires a minimum subtotal of $${found.minOrderAmount} (Current: $${calcs.subtotal.toFixed(2)}).`
      };
    }
    setAppliedDiscount(found);
    showToast('Privilege Applied', `${found.code}: ${found.description}`, 'success');
    return { success: true, message: `Code ${found.code} applied successfully.` };
  };

  const removeDiscountCode = () => {
    setAppliedDiscount(null);
    showToast('Code Removed', 'Promotional code cleared.', 'info');
  };

  // Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist(prev => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter(id => id !== productId) : [...prev, productId];
      showToast(
        exists ? 'Removed from Curations' : 'Saved to Curations',
        exists ? 'Item removed from your personal wishlist.' : 'Item saved to your curated private collection.',
        'info'
      );
      return next;
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  // Authoritative calculations
  const cartCalculations = storeService.calculateOrder(
    cart,
    appliedDiscount ? appliedDiscount.code : undefined,
    selectedShippingMethod.id
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Checkout
  const processCheckout = (params: {
    shippingAddress: any;
    shippingMethodId: string;
    paymentMethod: 'card' | 'bank_wire' | 'cash_on_delivery';
    customerNotes?: string;
  }) => {
    const result = storeService.createOrder({
      items: cart,
      shippingAddress: params.shippingAddress,
      shippingMethodId: params.shippingMethodId,
      discountCodeStr: appliedDiscount?.code,
      paymentMethod: params.paymentMethod,
      customerNotes: params.customerNotes
    });

    if (result.success && result.order) {
      setLastConfirmedOrder(result.order);
      clearCart();
      refreshProducts();
      refreshOrders();
      setCurrentView('order-confirmation');
      showToast('Order Confirmed', `Order ${result.order.orderNumber} placed successfully.`, 'success');
      return { success: true, order: result.order };
    } else {
      showToast('Checkout Notice', result.error || 'Failed to place order.', 'error');
      return { success: false, error: result.error };
    }
  };

  // Admin handlers
  const updateProduct = (product: Product) => {
    storeService.saveProduct(product);
    refreshProducts();
    showToast('Product Saved', `${product.name} updated in the catalog.`, 'success');
  };

  const deleteProduct = (id: string) => {
    storeService.deleteProduct(id);
    refreshProducts();
    showToast('Product Deleted', 'Item removed from catalog.', 'info');
  };

  const updateOrderStatus = (orderId: string, status: any, trackingNumber?: string, note?: string) => {
    storeService.updateOrderStatus(orderId, status, trackingNumber, note);
    refreshOrders();
    showToast('Status Updated', `Order fulfillment set to ${status}.`, 'success');
  };

  const refundOrder = (orderId: string, reason: string) => {
    storeService.refundOrder(orderId, reason);
    refreshOrders();
    refreshProducts();
    showToast('Refund Processed', `Order has been marked refunded and stock restored.`, 'info');
  };

  const saveStoreSettings = (newSettings: StoreSettings) => {
    storeService.saveSettings(newSettings);
    refreshSettings();
    showToast('Settings Saved', 'Store parameters and policies updated.', 'success');
  };

  const createDiscount = (discount: DiscountCode) => {
    storeService.saveDiscount(discount);
    setDiscounts(storeService.getDiscounts());
    showToast('Promotion Created', `Privilege code ${discount.code} is now live.`, 'success');
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        discounts,
        settings,
        user,
        cart,
        wishlist,
        appliedDiscount,
        selectedShippingMethod,
        currentView,
        selectedProduct,
        lastConfirmedOrder,
        isCartOpen,
        isSearchOpen,
        isAccountModalOpen,
        isPoliciesModalOpen,
        activePolicy,
        adminRole,
        toasts,
        setCurrentView,
        openProductDetail,
        setIsCartOpen,
        setIsSearchOpen,
        setIsAccountModalOpen,
        openPolicyModal,
        closePolicyModal,
        setAdminRole,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        setSelectedShippingMethod,
        applyDiscountCode,
        removeDiscountCode,
        toggleWishlist,
        isInWishlist,
        processCheckout,
        refreshProducts,
        refreshOrders,
        refreshSettings,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        refundOrder,
        saveStoreSettings,
        createDiscount,
        cartCount,
        cartCalculations,
        showToast,
        dismissToast
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
