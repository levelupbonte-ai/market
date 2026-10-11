import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Compass, Feather, Hammer, Award } from 'lucide-react';

export const EditorialStory: React.FC = () => {
  const { openPolicyModal } = useStore();

  return (
    <section id="atelier-story" className="py-20 sm:py-28 bg-[#F4F1EA] border-t border-[#E8E4DA] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Editorial Split Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          <div className="lg:col-span-5 space-y-6">
            <span className="text-xs uppercase tracking-widest text-[#B87333] font-sans font-medium block">
              The Atelier Ethos
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#171614] leading-[1.15] font-light [text-wrap:balance]">
              We reject transient novelties in favor of tactile permanence.
            </h2>

            <p className="text-sm text-[#736E65] leading-relaxed font-sans">
              Founded in 2021 as a private union between Japanese woodworkers and Italian leather guilds, AURELIA exists to counter the disposable rhythm of modern commerce.
            </p>

            <p className="text-sm text-[#736E65] leading-relaxed font-sans">
              We produce in restrained annual editions. Our oak is seasoned outdoors for three winters; our ceramics are fired in traditional anagama wood kilns; our Tuscan bridle leathers are conditioned using plant tannins that bloom with age.
            </p>

            <div className="pt-2">
              <button
                onClick={() => openPolicyModal('shipping')}
                className="text-xs uppercase tracking-widest font-semibold text-[#171614] hover:text-[#B87333] transition-colors underline underline-offset-4 decoration-[#B87333]"
              >
                Learn About Our White Glove Logistics & Crating
              </button>
            </div>
          </div>

          {/* Right 3 Narrative Pillars */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="p-6 bg-[#FAF9F6] border border-[#E8E4DA] space-y-3">
              <Hammer className="w-5 h-5 text-[#B87333] stroke-[1.5]" />
              <h3 className="font-serif text-xl text-[#171614]">Generational Joinery</h3>
              <p className="text-xs text-[#736E65] leading-relaxed font-sans">
                Mortise-and-tenon wood joins crafted without industrial fasteners. Every joint accommodates natural seasonal humidity breathing.
              </p>
            </div>

            <div className="p-6 bg-[#FAF9F6] border border-[#E8E4DA] space-y-3">
              <Feather className="w-5 h-5 text-[#B87333] stroke-[1.5]" />
              <h3 className="font-serif text-xl text-[#171614]">Raw Honest Minerals</h3>
              <p className="text-xs text-[#736E65] leading-relaxed font-sans">
                Unfilled Roman travertine, raw unlacquered solid brass, and untreated linen that absorb light naturally without artificial glare.
              </p>
            </div>

            <div className="p-6 bg-[#FAF9F6] border border-[#E8E4DA] space-y-3">
              <Compass className="w-5 h-5 text-[#B87333] stroke-[1.5]" />
              <h3 className="font-serif text-xl text-[#171614]">Single-Studio Provenance</h3>
              <p className="text-xs text-[#736E65] leading-relaxed font-sans">
                No fragmented global assembly lines. Each piece is shaped, finished, inspected, and stamped under one roof by the original craftsman.
              </p>
            </div>

            <div className="p-6 bg-[#FAF9F6] border border-[#E8E4DA] space-y-3">
              <Award className="w-5 h-5 text-[#B87333] stroke-[1.5]" />
              <h3 className="font-serif text-xl text-[#171614]">Numbered Collector Archive</h3>
              <p className="text-xs text-[#736E65] leading-relaxed font-sans">
                Every furniture commission and major ceramic vessel is hand-numbered and accompanied by an embossed certificate of studio authenticity.
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
