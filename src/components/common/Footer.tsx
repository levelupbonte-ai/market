import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { ArrowRight, Check } from 'lucide-react';

export const Footer: React.FC = () => {
  const { settings, openPolicyModal, openCatalog } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubscribed(true);
  };

  return (
    <footer className="bg-[#171614] text-[#FAF9F6] border-t border-[#2A2824] pt-14 pb-12">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Main Footer Links & Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <span className="font-serif text-2xl tracking-[0.25em] uppercase font-light">
              {settings.storeName}
            </span>
            <p className="text-xs text-[#FAF9F6]/65 leading-relaxed max-w-sm">
              An independent design studio dedicated to tactile living, sculpted forms, and enduring material integrity. Founded on principles of timeless architecture and slow production.
            </p>
            <div className="pt-2 text-xs text-[#FAF9F6]/50 space-y-1">
              <p>Atelier Inquiries: {settings.supportEmail}</p>
              <p>Direct Concierge: {settings.supportPhone}</p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#B87333]">
              Curations
            </h5>
            <ul className="text-xs space-y-2 text-[#FAF9F6]/70">
              <li>
                <button
                  onClick={() => openCatalog('All')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Full Catalog
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCatalog('Furniture')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sculptural Furniture
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCatalog('Lighting')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Ambient Lighting
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCatalog('Ceramics')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Artisanal Ceramics
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCatalog('Leather Goods')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Fine Leather
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCatalog('Watches & Jewelry')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Watches & Jewelry
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCatalog('Electronics & Audio')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Electronics & Audio
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCatalog('Home & Kitchen')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home & Kitchen
                </button>
              </li>
            </ul>
          </div>

          {/* Policies & Care */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#B87333]">
              Client Care
            </h5>
            <ul className="text-xs space-y-2 text-[#FAF9F6]/70">
              <li>
                <button onClick={() => openPolicyModal('shipping')} className="hover:text-white transition-colors">
                  White Glove Shipping
                </button>
              </li>
              <li>
                <button onClick={() => openPolicyModal('returns')} className="hover:text-white transition-colors">
                  30-Day Returns Policy
                </button>
              </li>
              <li>
                <button onClick={() => openPolicyModal('privacy')} className="hover:text-white transition-colors">
                  Privacy & Data Security
                </button>
              </li>
              <li>
                <button onClick={() => openPolicyModal('terms')} className="hover:text-white transition-colors">
                  Warranty & Terms
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter / Private Dispatch */}
          <div className="lg:col-span-4 space-y-4">
            <h5 className="text-[11px] tracking-[0.2em] uppercase font-semibold text-[#B87333]">
              The Atelier Dispatch
            </h5>
            <p className="text-xs text-[#FAF9F6]/65 leading-relaxed">
              Receive private previews of limited seasonal firings, newly released furniture editions, and design salon dispatches.
            </p>

            {subscribed ? (
              <div className="p-3 bg-white/5 border border-white/10 flex items-center gap-2 text-xs text-[#FAF9F6]">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>You have been subscribed to our private collector dispatch.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 bg-white/5 border border-white/20 px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#B87333] transition-colors"
                  />
                  <button
                    type="submit"
                    className="bg-[#FAF9F6] text-[#171614] px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-[#D8D3C8] transition-colors flex items-center gap-1"
                  >
                    <span>Join</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[10px] text-[#FAF9F6]/40 leading-normal">
                  By joining, you agree to receive correspondence. Unsubscribe at any time with one click.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#FAF9F6]/40 gap-4">
          <p>© {new Date().getFullYear()} {settings.storeName} ATELIER INC. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-6">
            <span>SLOW CRAFT · SUSTAINABLE PRODUCTION</span>
            <a href="https://levelup-ecosystem.com/?ref=site" target="_blank" rel="noopener" className="uppercase underline underline-offset-2 hover:text-[#FAF9F6] transition-colors">
              <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden="true" style={{ display: 'inline', verticalAlign: '-1px', marginRight: '5px' }}><path fill="currentColor" d="M12 2l2.9 6.9L22 12l-7.1 3.1L12 22l-2.9-6.9L2 12l7.1-3.1z" /></svg>
              Made with LevelUp
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
};
