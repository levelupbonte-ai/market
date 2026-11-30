import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { Search, X, ArrowRight } from 'lucide-react';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, products, openProductDetail } = useStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    if (isSearchOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const matches = query.trim()
    ? products.filter(p => {
        const q = query.toLowerCase().trim();
        return (
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      })
    : [];

  const handleSelectProduct = (product: any) => {
    setIsSearchOpen(false);
    openProductDetail(product);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-20 p-4 animate-in fade-in">
      <div className="bg-[#FAF9F6] border border-[#E8E4DA] shadow-2xl max-w-2xl w-full p-6 space-y-6">
        
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-[#171614] pb-3">
          <Search className="w-5 h-5 text-[#171614] stroke-[1.5]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search curations by name, material, finish, or SKU..."
            className="flex-1 bg-transparent text-base sm:text-lg font-serif text-[#171614] placeholder-stone-400 focus:outline-none"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            className="p-1 text-[#736E65] hover:text-[#171614] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results or Suggestions */}
        <div className="max-h-96 overflow-y-auto space-y-3">
          {query.trim() === '' ? (
            <div className="text-xs text-[#736E65] space-y-2">
              <span className="uppercase tracking-widest font-semibold text-[#171614] block">
                Suggested Curations
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {['Rolex', 'MacBook Pro', 'AirPods Max', 'Sora Lounge Chair', 'Chanel', 'Leather Weekender', 'Nike Air Jordan'].map(item => (
                  <button
                    key={item}
                    onClick={() => setQuery(item)}
                    className="px-3 py-1 bg-[#F4F1EA] border border-[#E8E4DA] text-xs hover:border-[#171614] transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : matches.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#736E65]">
              No pieces match "{query}". Try searching for oak, brass, stoneware, or leather.
            </div>
          ) : (
            matches.map(product => (
              <div
                key={product.id}
                onClick={() => handleSelectProduct(product)}
                className="p-3 bg-white border border-[#E8E4DA] hover:border-[#171614] transition-all flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 object-cover border border-[#E8E4DA]"
                  />
                  <div>
                    <h4 className="font-serif text-sm text-[#171614] group-hover:text-[#B87333] transition-colors">
                      {product.name}
                    </h4>
                    <span className="text-[11px] text-[#736E65] font-sans">
                      {product.category} · ${product.price.toLocaleString()} USD
                    </span>
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-[#171614] group-hover:translate-x-1 transition-all" />
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
