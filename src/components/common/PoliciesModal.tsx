import React from 'react';
import { useStore } from '../../context/StoreContext';
import { X, ShieldCheck, Truck, RotateCcw, FileText } from 'lucide-react';

export const PoliciesModal: React.FC = () => {
  const { isPoliciesModalOpen, closePolicyModal, activePolicy, settings, openPolicyModal } = useStore();

  if (!isPoliciesModalOpen) return null;

  const titles = {
    shipping: 'Insured White-Glove Shipping & Transit',
    returns: '30-Day Studio Return & Exchange Privilege',
    privacy: 'Client Data Privacy & PCI Security Protocols',
    terms: 'Two-Year Craftsmanship Warranty & Terms of Service'
  };

  const policyContent = {
    shipping: (
      <div className="space-y-4 text-xs text-[#736E65] leading-relaxed font-sans">
        <p className="text-sm font-serif text-[#171614]">
          Every commission from AURELIA is dispatched using museum-grade archival packaging designed to absorb shock, vibration, and thermal shifts.
        </p>
        <div>
          <h4 className="font-semibold text-[#171614] uppercase tracking-wider mb-1">Standard Insured Courier</h4>
          <p>
            Complimentary on orders above ${settings.freeShippingThreshold} USD. Deliveries transit via DHL Express or FedEx Priority within 3–5 business days. Real-time signature verification is mandatory.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-[#171614] uppercase tracking-wider mb-1">White Glove Placement & Installation</h4>
          <p>
            For substantial architectural furniture and natural stone plinths ($150 USD tier), two certified delivery specialists will bring the piece into your room of choice, unpack, inspect, and remove all crates.
          </p>
        </div>
      </div>
    ),
    returns: (
      <div className="space-y-4 text-xs text-[#736E65] leading-relaxed font-sans">
        <p className="text-sm font-serif text-[#171614]">
          We believe in lifelong relationships with our collectors. If an object does not harmonize with your interior space, we offer seamless 30-day return privileges.
        </p>
        <div>
          <h4 className="font-semibold text-[#171614] uppercase tracking-wider mb-1">Return Eligibility</h4>
          <p>
            Items must remain in pristine, unblemished condition in their original presentation crating. Custom bespoke commissions involving non-standard timber selections cannot be returned once master carving has commenced.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-[#171614] uppercase tracking-wider mb-1">Complimentary Pickup</h4>
          <p>
            Contact our private concierge at {settings.supportEmail} and we will schedule an insured courier pickup directly from your residence.
          </p>
        </div>
      </div>
    ),
    privacy: (
      <div className="space-y-4 text-xs text-[#736E65] leading-relaxed font-sans">
        <p className="text-sm font-serif text-[#171614]">
          Your privacy is an essential luxury. We never monetize, rent, or distribute collector personal data to third-party advertising networks.
        </p>
        <div>
          <h4 className="font-semibold text-[#171614] uppercase tracking-wider mb-1">Payment Security (PCI-DSS Level 1)</h4>
          <p>
            Credit card transactions are processed via sandboxed, zero-retention tokenized gateways. Raw card numbers and CVC codes never touch our application databases.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-[#171614] uppercase tracking-wider mb-1">Right to Forgotten Data</h4>
          <p>
            Collectors may request complete account data deletion at any moment by contacting our data protection desk.
          </p>
        </div>
      </div>
    ),
    terms: (
      <div className="space-y-4 text-xs text-[#736E65] leading-relaxed font-sans">
        <p className="text-sm font-serif text-[#171614]">
          Every piece bearing the AURELIA hallmark is protected by our comprehensive two-year craftsmanship warranty against material or joinery defects.
        </p>
        <div>
          <h4 className="font-semibold text-[#171614] uppercase tracking-wider mb-1">Natural Material Character</h4>
          <p>
            Please note that natural quarter-sawn oak, unfilled Roman travertine, and unlacquered brass are living materials that naturally evolve over decades. Patina and organic stone fissures are genuine marks of authenticity rather than defects.
          </p>
        </div>
      </div>
    )
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-[#FAF9F6] border border-[#E8E4DA] shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[85vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#B87333]" />
            <h3 className="font-serif text-xl sm:text-2xl text-[#171614]">
              {titles[activePolicy]}
            </h3>
          </div>
          <button
            onClick={closePolicyModal}
            className="p-1 text-[#736E65] hover:text-[#171614] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switchers */}
        <div className="flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-wider">
          <button
            onClick={() => openPolicyModal('shipping')}
            className={`px-3 py-1.5 border transition-colors ${
              activePolicy === 'shipping' ? 'bg-[#171614] text-white border-[#171614]' : 'bg-[#F4F1EA] text-[#736E65] border-[#E8E4DA]'
            }`}
          >
            Shipping
          </button>
          <button
            onClick={() => openPolicyModal('returns')}
            className={`px-3 py-1.5 border transition-colors ${
              activePolicy === 'returns' ? 'bg-[#171614] text-white border-[#171614]' : 'bg-[#F4F1EA] text-[#736E65] border-[#E8E4DA]'
            }`}
          >
            Returns
          </button>
          <button
            onClick={() => openPolicyModal('privacy')}
            className={`px-3 py-1.5 border transition-colors ${
              activePolicy === 'privacy' ? 'bg-[#171614] text-white border-[#171614]' : 'bg-[#F4F1EA] text-[#736E65] border-[#E8E4DA]'
            }`}
          >
            Privacy
          </button>
          <button
            onClick={() => openPolicyModal('terms')}
            className={`px-3 py-1.5 border transition-colors ${
              activePolicy === 'terms' ? 'bg-[#171614] text-white border-[#171614]' : 'bg-[#F4F1EA] text-[#736E65] border-[#E8E4DA]'
            }`}
          >
            Warranty
          </button>
        </div>

        {/* Policy Body */}
        <div className="py-2">
          {policyContent[activePolicy]}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#E8E4DA] flex justify-end">
          <button
            onClick={closePolicyModal}
            className="px-5 py-2 bg-[#171614] text-[#FAF9F6] text-xs font-semibold uppercase tracking-wider hover:bg-[#2E2B27]"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
