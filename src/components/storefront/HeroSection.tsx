import React from 'react';
import { useStore } from '../../context/StoreContext';
import { ArrowRight, Compass } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { setCurrentView } = useStore();

  const handleExplore = () => {
    setCurrentView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollStory = () => {
    const el = document.getElementById('atelier-story');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#FAF9F6] border-b border-[#E8E4DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Editorial Narrative */}
          <div className="lg:col-span-5 space-y-6 animate-fade-in-up">
            <div className="flex items-center gap-2 text-xs text-[#736E65] tracking-widest uppercase font-medium">
              <span>Collection No. 04</span>
              <span aria-hidden="true">·</span>
              <span>Autumn / Winter Curation</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#171614] leading-[1.1] tracking-tight font-light [text-wrap:balance]">
              Objects sculpted for quiet, contemplative living.
            </h1>

            <p className="text-sm sm:text-base text-[#736E65] leading-relaxed max-w-lg font-sans">
              Hand-carved solid Japanese oak, mouth-blown smoked glass, raw travertine stone, and Tuscan bridle leather. Built to endure generations of touch.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={handleExplore}
                className="px-7 py-3.5 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-all flex items-center gap-2 group shadow-sm cursor-pointer"
              >
                <span>Explore Curations</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={handleScrollStory}
                className="px-6 py-3.5 border border-[#171614]/30 text-[#171614] text-xs font-semibold tracking-widest uppercase hover:border-[#171614] hover:bg-[#F4F1EA] transition-all flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Our Philosophy</span>
              </button>
            </div>

            {/* Zero-Pill Clean Metadata */}
            <div className="pt-6 border-t border-[#E8E4DA] flex items-center gap-4 text-xs text-[#736E65]">
              <div>
                <span className="font-serif text-lg text-[#171614] block">100%</span>
                <span className="text-[11px] uppercase tracking-wider">Natural Materials</span>
              </div>
              <span className="h-6 w-px bg-[#E8E4DA]" aria-hidden="true" />
              <div>
                <span className="font-serif text-lg text-[#171614] block">Artisan-Made</span>
                <span className="text-[11px] uppercase tracking-wider">Studio Provenance</span>
              </div>
              <span className="h-6 w-px bg-[#E8E4DA]" aria-hidden="true" />
              <div>
                <span className="font-serif text-lg text-[#171614] block">Two-Year</span>
                <span className="text-[11px] uppercase tracking-wider">Master Warranty</span>
              </div>
            </div>
          </div>

          {/* Right Hero Image Showcase */}
          <div className="lg:col-span-7 animate-scale-in">
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-[#F4F1EA] border border-[#E8E4DA] group">
              <img
                src="/src/assets/images/hero_atelier_living_1791708098217.jpg"
                alt="Architectural living room with sculpted oak lounge furniture and warm sunlight"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-700 ease-out"
                loading="eager"
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
