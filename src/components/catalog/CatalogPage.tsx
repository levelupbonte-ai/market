import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../storefront/ProductCard';
import { Search, SlidersHorizontal, ArrowUpDown, X, RotateCcw } from 'lucide-react';

export const CatalogPage: React.FC = () => {
  const { products, selectedCatalogCategory, openCatalog } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>(selectedCatalogCategory || 'All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PAGE_SIZE = 24;

  // Sync with context category (e.g. from URL /catalog/furniture or sidebar)
  useEffect(() => {
    setSelectedCategory(selectedCatalogCategory || 'All');
    setCurrentPage(1);
  }, [selectedCatalogCategory]);

  // Listen to custom category and sort navigation events
  useEffect(() => {
    const handleCategoryEvent = (e: any) => {
      if (e.detail) {
        setSelectedCategory(e.detail);
        setCurrentPage(1);
      }
    };
    const handleSortEvent = (e: any) => {
      if (e.detail) {
        setSortBy(e.detail);
        setCurrentPage(1);
      }
    };
    window.addEventListener('filter-category', handleCategoryEvent);
    window.addEventListener('sort-catalog', handleSortEvent);
    return () => {
      window.removeEventListener('filter-category', handleCategoryEvent);
      window.removeEventListener('sort-catalog', handleSortEvent);
    };
  }, []);

  const categories = [
    'All',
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

  // Reset page when search or category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, sortBy, maxPrice, onlyInStock]);

  // Filtering Logic
  const filteredProducts = products.filter(product => {
    if (!product.published) return false;

    // Category filter
    if (selectedCategory !== 'All' && product.category !== selectedCategory) {
      return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = product.name.toLowerCase().includes(q);
      const matchTagline = product.tagline.toLowerCase().includes(q);
      const matchSku = product.sku.toLowerCase().includes(q);
      const matchCat = product.category.toLowerCase().includes(q);
      if (!matchName && !matchTagline && !matchSku && !matchCat) return false;
    }

    // Price filter
    if (product.price > maxPrice) {
      return false;
    }

    // In stock filter
    if (onlyInStock && product.inventoryQuantity <= 0) {
      return false;
    }

    return true;
  });

  // Sorting Logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'rating') {
      const rA = a.reviews.length ? a.reviews.reduce((s, r) => s + r.rating, 0) / a.reviews.length : 0;
      const rB = b.reviews.length ? b.reviews.reduce((s, r) => s + r.rating, 0) / b.reviews.length : 0;
      return rB - rA;
    }
    // Default featured
    return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
  });

  const resetFilters = () => {
    openCatalog('All');
    setSearchQuery('');
    setMaxPrice(20000);
    setOnlyInStock(false);
    setSortBy('featured');
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(sortedProducts.length / PAGE_SIZE) || 1;
  const paginatedProducts = sortedProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const startItem = sortedProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * PAGE_SIZE, sortedProducts.length);

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-24">
      
      {/* Top Editorial Catalog Banner */}
      <div className="border-b border-[#E8E4DA] bg-[#F4F1EA] py-12 sm:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs uppercase tracking-widest text-[#736E65] font-sans font-medium block">
              Permanent Studio Catalog
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171614] font-light">
              Curated Objects & Living Pieces
            </h1>
            <p className="text-sm text-[#736E65] font-sans leading-relaxed pt-1">
              Explore our complete repertoire of handcrafted furniture, ambient luminaires, and tactile vessels.
            </p>
          </div>
        </div>
      </div>

      {/* Main Filter & Grid Container */}
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Filter Bar Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[#E8E4DA] gap-4">
          
          {/* Category Chips / Segmented tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => openCatalog(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#171614] text-[#FAF9F6]'
                    : 'text-[#736E65] hover:text-[#171614] bg-[#F4F1EA] border border-[#E8E4DA]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center gap-3">
            
            {/* Inline Search */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#736E65] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search catalog..."
                className="w-full bg-white border border-[#E8E4DA] pl-8 pr-3 py-1.5 text-xs text-[#171614] placeholder-stone-400 focus:outline-none focus:border-[#171614]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="relative flex items-center">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="bg-white border border-[#E8E4DA] px-3 py-1.5 text-xs text-[#171614] font-medium focus:outline-none focus:border-[#171614] appearance-none pr-8 cursor-pointer"
              >
                <option value="featured">Featured Curations</option>
                <option value="newest">Newest Additions</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
              <ArrowUpDown className="w-3 h-3 text-[#736E65] absolute right-2.5 pointer-events-none" />
            </div>

            {/* Filter Toggle Mobile */}
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="md:hidden p-2 border border-[#E8E4DA] bg-white text-[#171614]"
              aria-label="Filter options"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

          </div>
        </div>

        {/* Secondary Filter Bar (Price Slider, In Stock Only, Reset) */}
        <div className={`py-4 flex flex-wrap items-center justify-between text-xs text-[#736E65] border-b border-[#E8E4DA] gap-4 ${
          mobileFilterOpen ? 'block' : 'hidden md:flex'
        }`}>
          <div className="flex flex-wrap items-center gap-6">
            
            {/* Price slider */}
            <div className="flex items-center gap-3">
              <span>Max Price:</span>
              <input
                type="range"
                min="50"
                max="20000"
                step="100"
                value={maxPrice}
                onChange={e => setMaxPrice(Number(e.target.value))}
                className="w-32 accent-[#171614] cursor-pointer"
              />
              <span className="font-semibold text-[#171614] tabular-nums">${maxPrice.toLocaleString()}</span>
            </div>

            {/* In stock checkbox */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={e => setOnlyInStock(e.target.checked)}
                className="rounded-none accent-[#171614]"
              />
              <span className="text-[#171614]">In Studio Reserve Only</span>
            </label>
          </div>

          <div className="flex items-center gap-4">
            <span className="tabular-nums">
              Showing <strong className="text-[#171614]">{startItem}–{endItem}</strong> of {sortedProducts.length} works
            </span>

            {(selectedCategory !== 'All' || searchQuery || maxPrice < 20000 || onlyInStock) && (
              <button
                onClick={resetFilters}
                className="text-xs text-[#171614] underline hover:text-[#B87333] flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {sortedProducts.length === 0 ? (
          <div className="py-24 text-center space-y-4 max-w-md mx-auto">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F4F1EA] border border-[#E8E4DA] flex items-center justify-center text-[#736E65]">
              <Search className="w-5 h-5 stroke-[1.5]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-xl text-[#171614]">No curations match your criteria</h3>
              <p className="text-xs text-[#736E65] leading-relaxed">
                Try widening your price range, searching for another material or finish, or resetting the filter options.
              </p>
            </div>
            <button
              onClick={resetFilters}
              className="px-6 py-2.5 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 lg:gap-8 pt-8">
              {paginatedProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-14 pt-8 border-t border-[#E8E4DA] flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-[#736E65]">
                  Page <strong className="text-[#171614]">{currentPage}</strong> of {totalPages}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage(prev => Math.max(1, prev - 1));
                      window.scrollTo({ top: 200, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#E8E4DA] bg-white text-[#171614] hover:bg-[#F4F1EA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => {
                        setCurrentPage(page);
                        window.scrollTo({ top: 200, behavior: 'smooth' });
                      }}
                      className={`w-9 h-9 text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                        currentPage === page
                          ? 'bg-[#171614] text-[#FAF9F6]'
                          : 'bg-white border border-[#E8E4DA] text-[#736E65] hover:text-[#171614] hover:bg-[#F4F1EA]'
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage(prev => Math.min(totalPages, prev + 1));
                      window.scrollTo({ top: 200, behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border border-[#E8E4DA] bg-white text-[#171614] hover:bg-[#F4F1EA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
};
