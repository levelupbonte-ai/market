export interface ProductVariant {
  id: string;
  name: string; // e.g. "Smoked Oak / Brass", "100ml / Extrait"
  sku: string;
  price: number;
  compareAtPrice?: number;
  inventoryQuantity: number;
  inStock: boolean;
  image?: string;
}

export interface ProductReview {
  id: string;
  userName: string;
  userLocation: string;
  rating: number; // 1-5
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  helpfulCount?: number;
  userHelpful?: boolean;
  photos?: string[];
  variantPurchased?: string;
}

export type ProductCategory =
  | 'Furniture'
  | 'Lighting'
  | 'Ceramics'
  | 'Leather Goods'
  | 'Fragrance'
  | 'Watches & Jewelry'
  | 'Home & Kitchen'
  | 'Electronics & Audio'
  | 'Fashion & Footwear'
  | 'Sports & Outdoors';

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  currency: string;
  sku: string;
  images: string[];
  shortDescription: string;
  fullDescription: string;
  variants: ProductVariant[];
  inventoryQuantity: number;
  published: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  isNew?: boolean;
  specifications: {
    dimensions?: string;
    materials?: string;
    origin?: string;
    care?: string;
    weight?: string;
  };
  reviews: ProductReview[];
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  price: number;
  quantity: number;
  image: string;
  sku: string;
  category: string;
  maxStock: number;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type ShippingMethodId = 'standard' | 'express' | 'white-glove';

export interface ShippingMethod {
  id: ShippingMethodId;
  name: string;
  description: string;
  price: number;
  estimatedDelivery: string;
  freeThreshold?: number;
}

export interface DiscountCode {
  code: string;
  type: 'percentage' | 'fixed';
  value: number; // e.g. 15 for 15% or 50 for $50
  minOrderAmount?: number;
  expiryDate?: string;
  maxUses?: number;
  timesUsed: number;
  active: boolean;
  description: string;
}

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';

export interface OrderTimelineEvent {
  status: OrderStatus;
  date: string;
  note: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. AUR-89210
  createdAt: string;
  customer: {
    id?: string;
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: ShippingAddress;
  shippingMethod: ShippingMethod;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  discountCode?: string;
  shippingCost: number;
  taxAmount: number;
  total: number;
  paymentMethod: 'card' | 'bank_wire' | 'cash_on_delivery';
  paymentStatus: 'paid' | 'pending' | 'refunded';
  orderStatus: OrderStatus;
  timeline: OrderTimelineEvent[];
  trackingNumber?: string;
  carrier?: string;
  adminNotes?: string;
}

export interface CustomerUser {
  id: string;
  email: string;
  fullName: string;
  role: 'customer' | 'admin' | 'owner';
  savedAddresses: ShippingAddress[];
  wishlistIds: string[];
  createdAt: string;
}

export interface LocalAccountRecord {
  id: string;
  email: string;
  fullName: string;
  role: 'customer';
  passwordHash: string;
  salt: string;
  savedAddresses: ShippingAddress[];
  wishlistIds: string[];
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  currency: string;
  currencySymbol: string;
  supportEmail: string;
  supportPhone: string;
  announcementBar: {
    enabled: boolean;
    text: string;
    linkText?: string;
    linkUrl?: string;
  };
  taxRate: number; // e.g. 0.08 for 8%
  freeShippingThreshold: number;
  testPaymentMode: boolean;
  stripeEnabled: boolean;
  policies: {
    shipping: string;
    returns: string;
    privacy: string;
    terms: string;
  };
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}
