import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronRight,
  ArrowLeft,
  CircleUserRound
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    settings,
    user,
    isAuthenticated,
    products,
    cartCount,
    cartCalculations,
    wishlist,
    setIsCartOpen,
    setIsSearchOpen,
    setIsAccountModalOpen,
    openPolicyModal,
    currentView,
    setCurrentView,
    openCatalog,
    openProductDetail,
    openAuthPage,
    logoutAccount
  } = useStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);

  const departments = [
    'Furniture',
    'Lighting',
    'Ceramics',
    'Leather Goods',
    'Fragrance',
    'Watches & Jewelry',
    'Home & Kitchen',
    'Electronics & Audio',
    'Fashion & Footwear',
    'Sports & Outdoors'
  ];

  const firstName = isAuthenticated && user?.fullName
    ? user.fullName.split(' ')[0]
    : 'Sign in';

  // Lock body scroll & handle Escape key when sidebar is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
      setActiveSubmenu(null);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sidebarOpen]);

  const handleGoHome = () => {
    setSidebarOpen(false);
    setCurrentView('home');
  };

  const handleGoCatalog = (category = 'All', sortBy?: 'featured' | 'newest' | 'rating') => {
    setSidebarOpen(false);
    openCatalog(category);
    if (sortBy) {
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('sort-catalog', { detail: sortBy }));
      }, 30);
    }
  };

  const submenuProducts = activeSubmenu
    ? products.filter(p => p.published && p.category === activeSubmenu).slice(0, 10)
    : [];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E8E4DA] transition-all">
        {/* Main Navbar — Full Width Edge-to-Edge */}
        <div className="w-full px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18 sm:h-20">
            
            {/* LEFT: CLEAN FRAMELESS MENU BUTTON + BRAND LOGO */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 -ml-1.5 flex items-center justify-center text-[#171614] hover:text-[#736E65] transition-colors cursor-pointer"
                aria-label="Ouvrir le menu"
                aria-expanded={sidebarOpen}
                title="Menu"
              >
                <Menu className="w-5 h-5 sm:w-5.5 sm:h-5.5 stroke-[1.75]" />
              </button>

              <div
                className="flex flex-col items-start cursor-pointer group select-none text-left"
                onClick={handleGoHome}
              >
                <span className="font-serif text-xl sm:text-2xl md:text-3xl tracking-[0.2em] sm:tracking-[0.25em] text-[#171614] uppercase font-light transition-opacity group-hover:opacity-85 text-left">
                  {settings.storeName}
                </span>
                <span className="text-[8px] sm:text-[9px] tracking-[0.3em] uppercase text-[#736E65] font-sans -mt-0.5 text-left">
                  Atelier & Living
                </span>
              </div>
            </div>

            {/* RIGHT: CLEAN & ALIGNED CONTROLS */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              
              {/* Catalog Direct Access (Desktop) */}
              <button
                onClick={() => handleGoCatalog('All')}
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

              {/* Client Account / Login Button */}
              {isAuthenticated ? (
                <button
                  onClick={() => setIsAccountModalOpen(true)}
                  className="flex h-9 sm:h-10 px-2 sm:px-3 items-center justify-center gap-1.5 text-[#171614] hover:text-[#736E65] hover:bg-[#F4F1EA] transition-all cursor-pointer"
                  aria-label="Client account"
                  title="Mon Compte & Commandes"
                >
                  <User className="w-4 h-4 stroke-[1.5]" />
                  <span className="hidden sm:inline text-xs font-medium max-w-[90px] truncate">{firstName}</span>
                </button>
              ) : (
                <button
                  onClick={() => openAuthPage('login')}
                  className="flex h-9 sm:h-10 px-2 sm:px-3 items-center justify-center gap-1.5 text-[#171614] hover:text-[#736E65] hover:bg-[#F4F1EA] transition-all cursor-pointer"
                  aria-label="Connexion ou inscription"
                  title="Se connecter ou créer un compte"
                >
                  <User className="w-4 h-4 stroke-[1.5]" />
                  <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider whitespace-nowrap">Connexion</span>
                </button>
              )}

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

            </div>

          </div>
        </div>
      </header>

      {/* AMAZON-STYLE LEFT SIDEBAR DRAWER */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menu principal">
          {/* Dark Backdrop */}
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 transition-opacity animate-fade-in"
          />

          {/* Sidebar Container */}
          <aside className="relative z-10 w-[320px] sm:w-[365px] max-w-[85vw] h-full bg-white text-[#111111] shadow-2xl flex flex-col animate-slide-in-left">
            
            {/* Dark Top Greeting Banner (Amazon Style) */}
            <div className="bg-[#232F3E] text-white px-7 py-3.5 flex items-center justify-between shrink-0">
              <button
                onClick={() => {
                  setSidebarOpen(false);
                  if (isAuthenticated) {
                    setIsAccountModalOpen(true);
                  } else {
                    openAuthPage('login');
                  }
                }}
                className="flex items-center gap-3 text-left hover:opacity-90 transition-opacity cursor-pointer"
              >
                <CircleUserRound className="w-7 h-7 stroke-[1.6] text-white shrink-0" />
                <span className="text-[18px] font-bold tracking-tight leading-none">
                  Hello, {firstName}
                </span>
              </button>

              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 text-white/80 hover:text-white transition-colors cursor-pointer"
                aria-label="Fermer le menu"
              >
                <X className="w-6 h-6 stroke-[1.75]" />
              </button>
            </div>

            {/* Scrollable White Menu Body */}
            <div className="flex-1 overflow-y-auto bg-white pb-10">
              {activeSubmenu === null ? (
                <>
                  {/* SECTION 1: TRENDING */}
                  <div className="pt-4 pb-2">
                    <h3 className="px-8 py-2 text-[17px] font-bold text-[#111111] tracking-tight">
                      Trending
                    </h3>
                    <ul className="text-[14px] text-[#111111]">
                      <li>
                        <button
                          onClick={() => handleGoCatalog('All', 'rating')}
                          className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          Best Sellers
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={() => handleGoCatalog('All', 'newest')}
                          className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          New Releases
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={handleGoHome}
                          className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          Curated Home
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={() => handleGoCatalog('All', 'featured')}
                          className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          Full Atelier Catalog
                        </button>
                      </li>
                    </ul>
                  </div>

                  <div className="border-t border-[#D5D9D9] my-1.5" />

                  {/* SECTION 2: SHOP BY DEPARTMENT (with right chevrons >) */}
                  <div className="pt-3 pb-2">
                    <h3 className="px-8 py-2 text-[17px] font-bold text-[#111111] tracking-tight">
                      Shop by Department
                    </h3>
                    <ul className="text-[14px] text-[#111111]">
                      {departments.map(dept => (
                        <li key={dept}>
                          <button
                            onClick={() => setActiveSubmenu(dept)}
                            className="w-full flex items-center justify-between px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer group"
                          >
                            <span>{dept}</span>
                            <ChevronRight className="w-4 h-4 text-[#888C8C] group-hover:text-[#111111] transition-colors" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#D5D9D9] my-1.5" />

                  {/* SECTION 3: PROGRAMS & FEATURES */}
                  <div className="pt-3 pb-2">
                    <h3 className="px-8 py-2 text-[17px] font-bold text-[#111111] tracking-tight">
                      Programs & Services
                    </h3>
                    <ul className="text-[14px] text-[#111111]">
                      <li>
                        <button
                          onClick={() => {
                            setSidebarOpen(false);
                            setIsSearchOpen(true);
                          }}
                          className="w-full flex items-center justify-between px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer group"
                        >
                          <span>Search Merchandise</span>
                          <ChevronRight className="w-4 h-4 text-[#888C8C] group-hover:text-[#111111]" />
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={() => {
                            setSidebarOpen(false);
                            setIsCartOpen(true);
                          }}
                          className="w-full flex items-center justify-between px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer group"
                        >
                          <span>Shopping Bag ({cartCount})</span>
                          <ChevronRight className="w-4 h-4 text-[#888C8C] group-hover:text-[#111111]" />
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={() => {
                            setSidebarOpen(false);
                            setIsAccountModalOpen(true);
                          }}
                          className="w-full flex items-center justify-between px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer group"
                        >
                          <span>Saved Wishlist ({wishlist.length})</span>
                          <ChevronRight className="w-4 h-4 text-[#888C8C] group-hover:text-[#111111]" />
                        </button>
                      </li>
                    </ul>
                  </div>

                  <div className="border-t border-[#D5D9D9] my-1.5" />

                  {/* SECTION 4: HELP & SETTINGS */}
                  <div className="pt-3 pb-2">
                    <h3 className="px-8 py-2 text-[17px] font-bold text-[#111111] tracking-tight">
                      Help & Settings
                    </h3>
                    <ul className="text-[14px] text-[#111111]">
                      <li>
                        <button
                          onClick={() => {
                            setSidebarOpen(false);
                            setIsAccountModalOpen(true);
                          }}
                          className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          Your Account & Orders
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={() => {
                            setSidebarOpen(false);
                            openPolicyModal('shipping');
                          }}
                          className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          White Glove Shipping
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={() => {
                            setSidebarOpen(false);
                            openPolicyModal('returns');
                          }}
                          className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          30-Day Returns Policy
                        </button>
                      </li>
                      <li>
                        <button
                          onClick={() => {
                            setSidebarOpen(false);
                            openPolicyModal('privacy');
                          }}
                          className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          Privacy & Security
                        </button>
                      </li>
                      {isAuthenticated ? (
                        <>
                          <li>
                            <button
                              onClick={() => {
                                setSidebarOpen(false);
                                openAuthPage('login');
                              }}
                              className="w-full text-left px-8 py-3 hover:bg-[#EAEDED] transition-colors cursor-pointer"
                            >
                              Switch Account / Register
                            </button>
                          </li>
                          <li>
                            <button
                              onClick={() => {
                                setSidebarOpen(false);
                                logoutAccount();
                              }}
                              className="w-full text-left px-8 py-3 text-rose-700 font-medium hover:bg-[#EAEDED] transition-colors cursor-pointer"
                            >
                              Sign Out
                            </button>
                          </li>
                        </>
                      ) : (
                        <li>
                          <button
                            onClick={() => {
                              setSidebarOpen(false);
                              openAuthPage('login');
                            }}
                            className="w-full text-left px-8 py-3 font-semibold hover:bg-[#EAEDED] transition-colors cursor-pointer"
                          >
                            Sign In / Create Account
                          </button>
                        </li>
                      )}
                    </ul>
                  </div>
                </>
              ) : (
                /* SUBMENU DRILL-DOWN VIEW (Amazon Style) */
                <div>
                  <button
                    onClick={() => setActiveSubmenu(null)}
                    className="w-full flex items-center gap-3 px-8 py-3.5 border-b border-[#D5D9D9] text-[14px] font-bold text-[#111111] uppercase tracking-wide hover:bg-[#EAEDED] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#565959]" />
                    <span>Main Menu</span>
                  </button>

                  <div className="pt-3 pb-2">
                    <h3 className="px-8 py-2.5 text-[17px] font-bold text-[#111111] tracking-tight">
                      {activeSubmenu}
                    </h3>

                    <ul className="text-[14px] text-[#111111]">
                      <li>
                        <button
                          onClick={() => handleGoCatalog(activeSubmenu)}
                          className="w-full text-left px-8 py-3 font-semibold hover:bg-[#EAEDED] transition-colors cursor-pointer"
                        >
                          All {activeSubmenu}
                        </button>
                      </li>
                    </ul>

                    <div className="border-t border-[#D5D9D9] my-2" />

                    <h4 className="px-8 py-2 text-[14px] font-bold text-[#565959]">
                      Featured Pieces
                    </h4>
                    <ul className="text-[14px] text-[#111111]">
                      {submenuProducts.map(prod => (
                        <li key={prod.id}>
                          <button
                            onClick={() => {
                              setSidebarOpen(false);
                              openProductDetail(prod);
                            }}
                            className="w-full flex items-center justify-between px-8 py-2.5 hover:bg-[#EAEDED] transition-colors text-left cursor-pointer"
                          >
                            <span className="truncate pr-3">{prod.name}</span>
                            <span className="text-xs text-[#565959] font-mono shrink-0">
                              ${prod.price}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

          </aside>
        </div>
      )}
    </>
  );
};
