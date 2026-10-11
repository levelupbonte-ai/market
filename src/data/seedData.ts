import { Product, DiscountCode, StoreSettings, Order, CustomerUser } from '../types';
import { FULL_CATALOG_PRODUCTS } from './productsCatalog';

export const INITIAL_PRODUCTS: Product[] = FULL_CATALOG_PRODUCTS;

export const INITIAL_DISCOUNTS: DiscountCode[] = [
  {
    code: 'ATELIER10',
    type: 'percentage',
    value: 10,
    minOrderAmount: 200,
    expiryDate: '2027-12-31',
    maxUses: 1000,
    timesUsed: 42,
    active: true,
    description: '10% off your curated selection on orders over $200'
  },
  {
    code: 'WELCOME50',
    type: 'fixed',
    value: 50,
    minOrderAmount: 300,
    expiryDate: '2027-12-31',
    maxUses: 500,
    timesUsed: 19,
    active: true,
    description: '$50 introductory atelier gift for orders above $300'
  },
  {
    code: 'ARCHITECT15',
    type: 'percentage',
    value: 15,
    minOrderAmount: 800,
    expiryDate: '2027-06-30',
    maxUses: 200,
    timesUsed: 12,
    active: true,
    description: '15% interior trade & private collectors courtesy'
  }
];

export const INITIAL_SETTINGS: StoreSettings = {
  storeName: 'AURELIA',
  tagline: 'Luxury Living & Artisanal Objects',
  currency: 'USD',
  currencySymbol: '$',
  supportEmail: 'concierge@aurelia-atelier.com',
  supportPhone: '+1 (800) 492-3819',
  announcementBar: {
    enabled: false,
    text: '',
    linkText: '',
    linkUrl: '#catalog'
  },
  taxRate: 0.0825, // 8.25%
  freeShippingThreshold: 350,
  testPaymentMode: false,
  stripeEnabled: true,
  policies: {
    shipping: 'Every item is packaged in museum-grade, climate-cushioned archival boxes. White-glove delivery includes uncrating, room placement, and packaging removal by insured specialists. Ground shipping delivers within 3–5 business days.',
    returns: 'We accept returns of unblemished pieces in original presentation packaging within 30 days of receipt. Custom bespoke furniture commissions are final sale once production begins.',
    privacy: 'Your privacy is paramount. We do not sell or monetize personal client data. Payments are processed via encrypted zero-retention PCI-DSS level 1 security protocols.',
    terms: 'All items are protected by our two-year craftsmanship warranty against material or structural defects. Inquiries are addressed directly by our concierge team.'
  }
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-89210',
    orderNumber: 'AUR-89210',
    createdAt: '2026-10-09T14:22:10Z',
    customer: {
      id: 'cust-1',
      name: 'Victoria Hawthorne',
      email: 'victoria.h@atelier-design.com',
      phone: '+1 (415) 882-9102'
    },
    shippingAddress: {
      fullName: 'Victoria Hawthorne',
      email: 'victoria.h@atelier-design.com',
      phone: '+1 (415) 882-9102',
      addressLine1: '742 Montgomery St, Penthouse B',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94111',
      country: 'United States'
    },
    shippingMethod: {
      id: 'white-glove',
      name: 'White-Glove Delivery',
      description: 'Scheduled inside delivery, assembly, and packaging disposal',
      price: 120,
      estimatedDelivery: '3-5 business days'
    },
    items: [
      {
        productId: 'fur-001',
        variantId: 'fur-001-var-1',
        productName: 'Sora Sculptural Oak Lounge Chair',
        variantName: 'Natural White Oak / Cream Bouclé',
        price: 1850,
        quantity: 1,
        image: '/src/assets/images/hero_atelier_living_1791708098217.jpg',
        sku: 'AUR-FUR-SRA-01',
        category: 'Furniture',
        maxStock: 7
      },
      {
        productId: 'crm-001',
        variantId: 'crm-001-var-1',
        productName: 'Wabi Ribbed Stoneware Vessel',
        variantName: 'Matte Ivory Chalk Slip',
        price: 420,
        quantity: 1,
        image: '/src/assets/images/product_ceramic_vessel_1791708108292.jpg',
        sku: 'AUR-CRM-WBI-01',
        category: 'Ceramics',
        maxStock: 9
      }
    ],
    subtotal: 2270,
    discountAmount: 227,
    discountCode: 'ATELIER10',
    shippingCost: 120,
    taxAmount: 178.45,
    total: 2341.45,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    orderStatus: 'processing',
    trackingNumber: 'DHL-EX-99201481',
    carrier: 'DHL Express Special Cargo',
    adminNotes: 'Client requested delivery window after 2 PM. White glove team notified.',
    timeline: [
      {
        status: 'paid',
        date: '2026-10-09T14:22:10Z',
        note: 'Payment verified and settlement confirmed.'
      },
      {
        status: 'processing',
        date: '2026-10-10T09:15:00Z',
        note: 'Piece inspected in Kyoto workshop, prepared for air transit.'
      }
    ]
  },
  {
    id: 'ord-89204',
    orderNumber: 'AUR-89204',
    createdAt: '2026-10-06T18:40:00Z',
    customer: {
      name: 'Oliver St. Clair',
      email: 'oliver.stclair@mayfair.co.uk',
      phone: '+44 20 7946 0912'
    },
    shippingAddress: {
      fullName: 'Oliver St. Clair',
      email: 'oliver.stclair@mayfair.co.uk',
      phone: '+44 20 7946 0912',
      addressLine1: '14 Berkeley Square',
      city: 'London',
      state: 'Greater London',
      postalCode: 'W1J 6BL',
      country: 'United Kingdom'
    },
    shippingMethod: {
      id: 'express',
      name: 'Air Express Courier',
      description: 'Insured carbon-neutral flight transit',
      price: 35,
      estimatedDelivery: '2-3 business days'
    },
    items: [
      {
        productId: 'lea-001',
        variantId: 'lea-001-var-1',
        productName: 'Palermo Saddle Leather Weekender',
        variantName: 'Natural Cognac Saddle Leather',
        price: 1250,
        quantity: 1,
        image: '/src/assets/images/product_leather_bag_1791708127744.jpg',
        sku: 'AUR-LTH-PLR-01',
        category: 'Leather Goods',
        maxStock: 8
      }
    ],
    subtotal: 1250,
    discountAmount: 50,
    discountCode: 'WELCOME50',
    shippingCost: 0,
    taxAmount: 99.00,
    total: 1299.00,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    orderStatus: 'shipped',
    trackingNumber: 'FEDEX-PRI-88192301',
    carrier: 'FedEx International Priority',
    adminNotes: 'Leather conditioning certificate included in package envelope.',
    timeline: [
      {
        status: 'paid',
        date: '2026-10-06T18:40:00Z',
        note: 'Payment authorized and settled.'
      },
      {
        status: 'processing',
        date: '2026-10-07T11:00:00Z',
        note: 'Florentine studio completed monogram tag.'
      },
      {
        status: 'shipped',
        date: '2026-10-08T15:20:00Z',
        note: 'Dispatched from Milan hub via FedEx Priority.'
      }
    ]
  }
];

export const INITIAL_USER: CustomerUser = {
  id: 'cust-1',
  email: 'client@atelier-aurelia.com',
  fullName: 'Julian Vance',
  role: 'customer',
  savedAddresses: [
    {
      fullName: 'Julian Vance',
      email: 'client@atelier-aurelia.com',
      phone: '+1 (212) 555-0199',
      addressLine1: '450 West 14th Street, Apt 11A',
      city: 'New York',
      state: 'NY',
      postalCode: '10014',
      country: 'United States'
    }
  ],
  wishlistIds: ['crm-001', 'lgt-001'],
  createdAt: '2026-01-10T12:00:00Z'
};
