import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { SeoHead } from './components/seo/SeoHead';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { SearchModal } from './components/common/SearchModal';
import { PoliciesModal } from './components/common/PoliciesModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { CustomerAccountModal } from './components/account/CustomerAccountModal';

// Views
import { HeroSection } from './components/storefront/HeroSection';
import { FeaturedCollections } from './components/storefront/FeaturedCollections';
import { ProductGrid } from './components/storefront/ProductGrid';
import { EditorialStory } from './components/storefront/EditorialStory';
import { CatalogPage } from './components/catalog/CatalogPage';
import { ProductDetailPage } from './components/product/ProductDetailPage';
import { CheckoutPage } from './components/checkout/CheckoutPage';
import { OrderConfirmationModal } from './components/checkout/OrderConfirmationModal';
import { AuthPage } from './components/auth/AuthPage';

const AppContent: React.FC = () => {
  const { currentView, selectedProduct } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#171614] selection:bg-[#171614] selection:text-white">
      <SeoHead />
      <ToastContainer />
      <Header />

      <main className="flex-1">
        {currentView === 'home' && (
          <>
            <HeroSection />
            <FeaturedCollections />
            <ProductGrid />
            <EditorialStory />
          </>
        )}

        {currentView === 'catalog' && <CatalogPage />}
        {currentView === 'product-detail' && <ProductDetailPage key={selectedProduct?.id || 'none'} />}
        {currentView === 'checkout' && <CheckoutPage />}
        {currentView === 'order-confirmation' && <OrderConfirmationModal />}
        {currentView === 'login' && <AuthPage />}
      </main>

      {/* Persistent Footer except in full checkout */}
      {currentView !== 'checkout' && <Footer />}

      {/* Global Slide-overs & Overlays */}
      <CartDrawer />
      <CustomerAccountModal />
      <SearchModal />
      <PoliciesModal />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
