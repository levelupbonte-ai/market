import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from './ProductCard';
import { ArrowRight } from 'lucide-react';

export const ProductGrid: React.FC = () => {
  const { products, setCurrentView } = useStore();
  const [activeTab, setActiveTab] = useState<'all' | 'best-sellers' | 'new-arrivals'>('all');

  const filteredProducts = products.filter(p => {
    if (!p.published) return false;
    if (activeTab === 'best-sellers') return p.bestSeller;
    if (activeTab === 'new-arrivals') return p.isNew;
    return true;
  });

  return (
    <section className="py-16 sm:py-24 bg-[#FAF9F6] border-t border-[#E8E4DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header & Tab Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-[#E8E4DA] gap-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#736E65] font-sans font-medium block">
              Permanent Collection
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#171614] mt-1 font-light">
              Featured Works & Objects
            </h2>
          </div>

          {/* Interactive Filter Tabs (Buttons allowed per skill guidelines) */}
          <div className="flex items-center gap-1 p-1 bg-[#F4F1EA] border border-[#E8E4DA] self-start md:self-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#171614] text-[#FAF9F6] shadow-xs'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              All Objects
            </button>
            <button
              onClick={() => setActiveTab('best-sellers')}
              className={`px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer ${
                activeTab === 'best-sellers'
                  ? 'bg-[#171614] text-[#FAF9F6] shadow-xs'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Best Sellers
            </button>
            <button
              onClick={() => setActiveTab('new-arrivals')}
              className={`px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer ${
                activeTab === 'new-arrivals'
                  ? 'bg-[#171614] text-[#FAF9F6] shadow-xs'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              New Editions
            </button>
          </div>
        </div>

        {/* 3-Column Desktop / 2-Column Tablet Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.slice(0, 9).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* View All CTA */}
        <div className="mt-14 text-center">
          <button
            onClick={() => {
              setCurrentView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#FAF9F6] border border-[#171614] text-[#171614] hover:bg-[#171614] hover:text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase transition-all duration-300 shadow-xs group cursor-pointer"
          >
            <span>Explore Entire Archive ({products.length} Items)</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>
    </section>
  );
};
