import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Search, Heart, ShoppingBag, User, Menu, X, ArrowRight } from 'lucide-react';

export const Header: React.FC = () => {
  const {
    settings,
    cartCount,
    cartCalculations,
    wishlist,
    setIsCartOpen,
    setIsSearchOpen,
    setIsAccountModalOpen,
    currentView,
    setCurrentView
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const categories = ['Furniture', 'Lighting', 'Ceramics', 'Leather Goods', 'Fragrance'];

  const handleNavClick = (view: 'home' | 'catalog', category?: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
    if (category) {
      window.dispatchEvent(new CustomEvent('filter-category', { detail: category }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E8E4DA] transition-all">
      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20">
          
          {/* LEFT: BRAND LOGO */}
          <div
            className="flex flex-col items-start cursor-pointer group shrink-0 select-none text-left"
            onClick={() => handleNavClick('home')}
          >
            <span className="font-serif text-xl sm:text-2xl md:text-3xl tracking-[0.2em] sm:tracking-[0.25em] text-[#171614] uppercase font-light transition-opacity group-hover:opacity-85 text-left">
              {settings.storeName}
            </span>
            <span className="text-[8px] sm:text-[9px] tracking-[0.3em] uppercase text-[#736E65] font-sans -mt-0.5 text-left">
              Atelier & Living
            </span>
          </div>

          {/* RIGHT: CLEAN & ALIGNED CONTROLS */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            
            {/* Catalog Direct Access (Desktop) */}
            <button
              onClick={() => handleNavClick('catalog')}
              className={`hidden md:inline-flex items-center px-4 py-2 text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer mr-1 ${
                currentView === 'catalog'
                  ? 'text-[#171614] bg-[#F4F1EA] border border-[#E8E4DA]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Catalog
            </button>

            {/* Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#171614] hover:text-[#736E65] hover:bg-[#F4F1EA] transition-all cursor-pointer"
              aria-label="Search catalog"
              title="Search objects & collections"
            >
              <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[1.5]" />
            </button>

            {/* Curated Wishlist Button */}
            <button
              onClick={() => setIsAccountModalOpen(true)}
              className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#171614] hover:text-[#736E65] hover:bg-[#F4F1EA] transition-all relative cursor-pointer"
              aria-label="Wishlist curations"
              title="Curated Wishlist"
            >
              <Heart className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[1.5]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 bg-[#B87333] rounded-full ring-2 ring-[#FAF9F6]" />
              )}
            </button>

            {/* Client Account Button (Desktop only) */}
            <button
              onClick={() => setIsAccountModalOpen(true)}
              className="hidden sm:flex w-10 h-10 items-center justify-center text-[#171614] hover:text-[#736E65] hover:bg-[#F4F1EA] transition-all cursor-pointer"
              aria-label="Client account"
              title="Client Account & Orders"
            >
              <User className="w-4 h-4 stroke-[1.5]" />
            </button>

            {/* Shopping Bag Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="h-9 sm:h-10 px-3 sm:px-3.5 bg-[#171614] text-[#FAF9F6] hover:bg-[#2B2925] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs select-none"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.75]" />
              <span className="text-xs font-semibold tabular-nums font-sans">
                {cartCount}
              </span>
              <span className="hidden md:inline text-[11px] opacity-80 border-l border-white/20 pl-2">
                ${cartCalculations.subtotal.toFixed(0)}
              </span>
            </button>

            {/* Menu Toggle for Collections */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#171614] hover:bg-[#F4F1EA] transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
              title="Explore Disciplines"
            >
              {mobileMenuOpen ? (
                <X className="w-4.5 h-4.5 stroke-[1.5]" />
              ) : (
                <Menu className="w-4.5 h-4.5 stroke-[1.5]" />
              )}
            </button>

          </div>

        </div>
      </div>

      {/* EXPANDABLE REFINED COLLECTIONS MENU (Desktop & Mobile) */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E8E4DA] bg-[#FAF9F6]/98 backdrop-blur-md px-6 sm:px-12 py-8 space-y-6 animate-slide-down shadow-xl">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8E4DA] gap-4">
              <div>
                <span className="text-[10px] tracking-[0.25em] uppercase text-[#736E65] font-semibold block">
                  Studio Disciplines
                </span>
                <h3 className="font-serif text-2xl text-[#171614] mt-0.5">
                  Explore Curated Mediums
                </h3>
              </div>

              <button
                onClick={() => handleNavClick('catalog')}
                className="self-start sm:self-auto text-xs font-semibold uppercase tracking-widest text-[#171614] hover:text-[#B87333] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Full Object Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => handleNavClick('catalog', cat)}
                  className="p-4 bg-[#F4F1EA] border border-[#E8E4DA] hover:border-[#171614] text-left transition-all group cursor-pointer"
                >
                  <span className="text-[10px] uppercase tracking-wider text-[#736E65] block font-sans">
                    Medium
                  </span>
                  <h4 className="font-serif text-lg text-[#171614] group-hover:text-[#B87333] transition-colors mt-1">
                    {cat}
                  </h4>
                  <span className="text-[11px] text-[#736E65] mt-2 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>View Pieces</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              ))}
            </div>

            {/* Quick Secondary Access */}
            <div className="pt-2 flex flex-wrap items-center justify-between text-xs text-[#736E65] border-t border-[#E8E4DA]/60 gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsAccountModalOpen(true);
                  }}
                  className="hover:text-[#171614] transition-colors flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-[#B87333]" />
                  <span>Client Account & Order Tracking</span>
                </button>
              </div>

              <div className="text-[11px] text-[#736E65]">
                Concierge Desk: concierge@aurelia-atelier.com
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
