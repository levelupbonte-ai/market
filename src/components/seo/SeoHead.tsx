import React, { useEffect } from 'react';
import { useStore } from '../../context/StoreContext';

export const SeoHead: React.FC = () => {
  const { currentView, selectedProduct, settings } = useStore();

  useEffect(() => {
    // Dynamic page title
    let title = `${settings.storeName} | Luxury Living & Objects`;
    let description = 'Curated luxury lifestyle studio featuring artisanal furniture, ambient lighting, fine leather, and handcrafted stoneware vessels.';

    if (currentView === 'catalog') {
      title = `Catalog & Curations | ${settings.storeName}`;
      description = 'Explore the complete directory of handcrafted furniture, ambient lamps, and stoneware vessels.';
    } else if (currentView === 'product-detail' && selectedProduct) {
      title = selectedProduct.seoTitle || `${selectedProduct.name} | ${settings.storeName}`;
      description = selectedProduct.seoDescription || selectedProduct.shortDescription;
    } else if (currentView === 'checkout') {
      title = `Secure Checkout | ${settings.storeName}`;
    } else if (currentView === 'login') {
      title = `Connexion & Compte Local | ${settings.storeName}`;
    }

    document.title = title;

    // Update meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }

    // Dynamic Schema.org JSON-LD structured data
    const existingScript = document.getElementById('json-ld-schema');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'json-ld-schema';
    script.type = 'application/ld+json';

    if (currentView === 'product-detail' && selectedProduct) {
      script.text = JSON.stringify({
        '@context': 'https://schema.org/',
        '@type': 'Product',
        name: selectedProduct.name,
        image: selectedProduct.images,
        description: selectedProduct.shortDescription,
        sku: selectedProduct.sku,
        brand: {
          '@type': 'Brand',
          name: settings.storeName
        },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'USD',
          price: selectedProduct.price,
          availability: selectedProduct.inventoryQuantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition'
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: selectedProduct.reviews.length ? (selectedProduct.reviews.reduce((s, r) => s + r.rating, 0) / selectedProduct.reviews.length).toFixed(1) : '5.0',
          reviewCount: Math.max(1, selectedProduct.reviews.length)
        }
      });
    } else {
      script.text = JSON.stringify({
        '@context': 'https://schema.org/',
        '@type': 'Store',
        name: settings.storeName,
        description: settings.tagline,
        url: window.location.origin,
        priceRange: '$$$$',
        currenciesAccepted: 'USD',
        paymentAccepted: 'Credit Card, Bank Wire'
      });
    }

    document.head.appendChild(script);

    return () => {
      const el = document.getElementById('json-ld-schema');
      if (el) el.remove();
    };
  }, [currentView, selectedProduct, settings]);

  return null;
};
