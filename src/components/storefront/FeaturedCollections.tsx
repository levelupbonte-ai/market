import React from 'react';
import { useStore } from '../../context/StoreContext';
import { ArrowUpRight } from 'lucide-react';

export const FeaturedCollections: React.FC = () => {
  const { setCurrentView, products } = useStore();

  const collections = [
    {
      title: 'Sculptural Furniture',
      category: 'Furniture',
      description: 'Quarter-sawn Japanese oak, monolithic travertine, and mortise-tenon joinery.',
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80'
    },
    {
      title: 'Ambient Lighting',
      category: 'Lighting',
      description: 'Mouth-blown tinted glass and machined brushed brass luminaires.',
      image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80'
    },
    {
      title: 'Artisanal Ceramics',
      category: 'Ceramics',
      description: 'Hand-carved stoneware thrown on manual kick-wheels and wood-kiln fired.',
      image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=80'
    },
    {
      title: 'Fine Leather & Travel',
      category: 'Leather Goods',
      description: 'Vegetable-tanned Tuscan bridle leather hand-burnished for generational patina.',
      image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80'
    }
  ];

  const handleSelectCollection = (cat: string) => {
    setCurrentView('catalog');
    window.dispatchEvent(new CustomEvent('filter-category', { detail: cat }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-16 sm:py-24 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 pb-4 border-b border-[#E8E4DA] gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#736E65] font-sans font-medium block">
              Curated Mediums
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#171614] mt-1 font-light">
              Craft Disciplines
            </h2>
          </div>
          <button
            onClick={() => {
              setCurrentView('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-xs uppercase tracking-widest text-[#171614] hover:text-[#B87333] transition-colors font-medium flex items-center gap-1.5 group cursor-pointer"
          >
            <span>View Full Directory</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* 4-Card Editorial Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {collections.map((col) => {
            const count = products.filter(p => p.category === col.category).length;

            return (
              <div
                key={col.category}
                onClick={() => handleSelectCollection(col.category)}
                className="group relative bg-[#F4F1EA] border border-[#E8E4DA] overflow-hidden cursor-pointer flex flex-col justify-between hover:border-[#D0C9BA] transition-all"
              >
                {/* Image Aspect 4:3 */}
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE6DC]">
                  <img
                    src={col.image}
                    alt={col.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#736E65]">
                      <span className="tracking-widest uppercase">{count} Objects</span>
                      <ArrowUpRight className="w-4 h-4 text-[#736E65] group-hover:text-[#171614] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                    <h3 className="font-serif text-xl text-[#171614] mt-2 group-hover:text-[#B87333] transition-colors font-normal">
                      {col.title}
                    </h3>
                    <p className="text-xs text-[#736E65] mt-1.5 leading-relaxed font-sans line-clamp-2">
                      {col.description}
                    </p>
                  </div>

                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#171614] underline underline-offset-4 decoration-stone-300 group-hover:decoration-[#171614] transition-all">
                    Discover Collection
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
