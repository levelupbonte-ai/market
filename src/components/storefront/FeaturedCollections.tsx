import React from 'react';
import { useStore } from '../../context/StoreContext';
import { ArrowUpRight } from 'lucide-react';

export const FeaturedCollections: React.FC = () => {
  const { openCatalog, products } = useStore();

  const collections = [
    {
      title: 'Sculptural Furniture',
      category: 'Furniture',
      description: 'Quarter-sawn Japanese oak, Roman travertine, and architectural sofas.',
      image: '/src/assets/images/hero_atelier_living_1791708098217.jpg'
    },
    {
      title: 'Watches & Jewelry',
      category: 'Watches & Jewelry',
      description: 'Swiss mechanical chronographs, luxury timepieces, and sculpted eyewear.',
      image: 'https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/1.webp'
    },
    {
      title: 'Electronics & Audio',
      category: 'Electronics & Audio',
      description: 'Studio laptops, flagship smartphones, tablets, and high-fidelity audio.',
      image: 'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp'
    },
    {
      title: 'Fine Leather & Bags',
      category: 'Leather Goods',
      description: 'Tuscan saddle leather weekenders, structured handbags, and totes.',
      image: '/src/assets/images/product_leather_bag_1791708127744.jpg'
    },
    {
      title: 'Home & Kitchen',
      category: 'Home & Kitchen',
      description: 'Culinary cookware, precision blenders, carbon steel woks, and dining.',
      image: 'https://cdn.dummyjson.com/product-images/kitchen-accessories/carbon-steel-wok/1.webp'
    },
    {
      title: 'Ambient Lighting',
      category: 'Lighting',
      description: 'Mouth-blown smoked glass and machined brushed brass luminaires.',
      image: '/src/assets/images/product_brass_lamp_1791708117701.jpg'
    },
    {
      title: 'Artisanal Ceramics',
      category: 'Ceramics',
      description: 'Hand-carved stoneware vessels, botanical planters, and ceramic decor.',
      image: '/src/assets/images/product_ceramic_vessel_1791708108292.jpg'
    },
    {
      title: 'Fragrance & Beauty',
      category: 'Fragrance',
      description: 'Signature botanical extraits, iconic eau de parfum, and daily care.',
      image: '/src/assets/images/product_botanical_perfume_1791708136689.jpg'
    }
  ];

  const handleSelectCollection = (cat: string) => {
    openCatalog(cat);
  };

  return (
    <section className="py-16 sm:py-24 bg-[#FAF9F6]">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 pb-4 border-b border-[#E8E4DA] gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#736E65] font-sans font-medium block">
              Curated Departments
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#171614] mt-1 font-light">
              Explore Every Universe
            </h2>
          </div>
          <button
            onClick={() => openCatalog('All')}
            className="text-xs uppercase tracking-widest text-[#171614] hover:text-[#B87333] transition-colors font-medium flex items-center gap-1.5 group cursor-pointer"
          >
            <span>View Full Directory ({products.length} Items)</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* 4-Card Editorial Grid (2 balanced rows) */}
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
