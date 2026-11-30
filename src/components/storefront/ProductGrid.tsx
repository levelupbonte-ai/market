import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from './ProductCard';
import { ArrowRight, Plus } from 'lucide-react';

export const ProductGrid: React.FC = () => {
  const { products, openCatalog } = useStore();
  const [activeTab, setActiveTab] = useState<'all' | 'best-sellers' | 'new-arrivals'>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState<number>(24);

  const departments = [
    'All',
    'Watches & Jewelry',
    'Electronics & Audio',
    'Furniture',
    'Home & Kitchen',
    'Fashion & Footwear',
    'Leather Goods',
    'Fragrance',
    'Lighting',
    'Ceramics',
    'Sports & Outdoors'
  ];

  const filteredProducts = products.filter(p => {
    if (!p.published) return false;
    if (selectedDepartment !== 'All' && p.category !== selectedDepartment) return false;
    if (activeTab === 'best-sellers') return p.bestSeller;
    if (activeTab === 'new-arrivals') return p.isNew;
    return true;
  });

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  return (
    <section className="py-16 sm:py-24 bg-[#FAF9F6] border-t border-[#E8E4DA]">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        
        {/* Section Header & Tab Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 pb-6 border-b border-[#E8E4DA] gap-6">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#736E65] font-sans font-medium block">
              Complete Marketplace ({filteredProducts.length} Articles Disponibles)
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#171614] mt-1 font-light">
              Featured Works & Real Products
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-[#F4F1EA] border border-[#E8E4DA] self-start md:self-auto">
            <button
              onClick={() => { setActiveTab('all'); setVisibleCount(24); }}
              className={`px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#171614] text-[#FAF9F6] shadow-xs'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              All Objects
            </button>
            <button
              onClick={() => { setActiveTab('best-sellers'); setVisibleCount(24); }}
              className={`px-3.5 py-1.5 text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer ${
                activeTab === 'best-sellers'
                  ? 'bg-[#171614] text-[#FAF9F6] shadow-xs'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Best Sellers
            </button>
            <button
              onClick={() => { setActiveTab('new-arrivals'); setVisibleCount(24); }}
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

        {/* Department Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-6 mb-4">
          {departments.map(dept => (
            <button
              key={dept}
              onClick={() => {
                setSelectedDepartment(dept);
                setVisibleCount(24);
              }}
              className={`px-3 py-1.5 text-[11px] font-medium tracking-wider uppercase whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                selectedDepartment === dept
                  ? 'bg-[#171614] text-[#FAF9F6] border-[#171614]'
                  : 'bg-white text-[#736E65] border-[#E8E4DA] hover:border-[#171614] hover:text-[#171614]'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        {/* Responsive Full-Width Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 lg:gap-8">
          {displayedProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Load More + Full Archive CTAs */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          {hasMore && (
            <button
              onClick={() => setVisibleCount(prev => prev + 24)}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171614] text-[#FAF9F6] hover:bg-[#2E2B27] text-xs font-semibold tracking-widest uppercase transition-all duration-300 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Afficher plus de produits ({filteredProducts.length - visibleCount} restants)</span>
            </button>
          )}

          <button
            onClick={() => openCatalog(selectedDepartment)}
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
