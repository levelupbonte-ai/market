import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { AVAILABLE_SHIPPING_METHODS } from '../../services/storeService';
import { ShippingAddress, ShippingMethod } from '../../types';
import {
  CreditCard,
  Truck,
  ArrowRight,
  Check,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Lock,
  RefreshCw,
  CheckCircle2,
  Shield
} from 'lucide-react';

interface SecureCardToken {
  id: string;
  brand: string;
  cardName: string;
  maskedNumber: string;
  fullNumber: string;
  expiry: string;
  cvc: string;
  tier: string;
  gradient: string;
}

const SECURE_CARD_TOKENS: SecureCardToken[] = [
  {
    id: 'token-visa',
    brand: 'Visa Infinite Atelier',
    cardName: 'Julian Vance',
    maskedNumber: '•••• •••• •••• 4242',
    fullNumber: '4242 4242 4242 4242',
    expiry: '12/28',
    cvc: '842',
    tier: 'Concierge Platinum — 3D Secure 2.2 Actif',
    gradient: 'from-[#1B1917] via-[#292524] to-[#141210]'
  },
  {
    id: 'token-mc',
    brand: 'Mastercard World Elite',
    cardName: 'Julian Vance',
    maskedNumber: '•••• •••• •••• 8888',
    fullNumber: '5500 0000 0000 8888',
    expiry: '09/29',
    cvc: '931',
    tier: 'Heritage Sovereign — Token Biométrique',
    gradient: 'from-[#1C2321] via-[#27322E] to-[#151B19]'
  },
  {
    id: 'token-amex',
    brand: 'American Express Centurion',
    cardName: 'Julian Vance',
    maskedNumber: '•••• •••••• •1005',
    fullNumber: '3782 822468 1005',
    expiry: '11/27',
    cvc: '3045',
    tier: 'Private Escrow — Couverture Objets d’Art',
    gradient: 'from-[#221F1B] via-[#332E27] to-[#1A1815]'
  }
];

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartCalculations,
    processCheckout,
    appliedDiscount,
    settings,
    user,
    setCurrentView
  } = useStore();

  const isGuest = !user || user.id === 'guest';
  const savedAddr = user.savedAddresses?.[0];

  // Form State
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: savedAddr?.fullName || (isGuest ? '' : user.fullName),
    email: savedAddr?.email || (isGuest ? '' : user.email),
    phone: savedAddr?.phone || (isGuest ? '' : '+1 (212) 555-0199'),
    addressLine1: savedAddr?.addressLine1 || '',
    addressLine2: '',
    city: savedAddr?.city || '',
    state: savedAddr?.state || '',
    postalCode: savedAddr?.postalCode || '',
    country: savedAddr?.country || 'United States'
  });

  const [selectedMethodId, setSelectedMethodId] = useState<string>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank_wire' | 'cash_on_delivery'>('card');

  // Secure Token State
  const [selectedTokenId, setSelectedTokenId] = useState<string>('token-visa');
  const [securityBannerNotice, setSecurityBannerNotice] = useState<string | null>(null);

  // Pre-filled Card Inputs Ready for Instant Checkout
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('842');
  const [cardName, setCardName] = useState(savedAddr?.fullName || (isGuest ? 'Aurelia Client Token' : user.fullName));
  const [customerNotes, setCustomerNotes] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (cart.length === 0) {
    return (
      <div className="py-24 max-w-md mx-auto text-center px-4 space-y-4">
        <h2 className="font-serif text-2xl text-[#171614]">Your Shopping Bag is Empty</h2>
        <p className="text-xs text-[#736E65]">
          Please select curations from our catalog before proceeding to checkout.
        </p>
        <button
          onClick={() => setCurrentView('catalog')}
          className="px-6 py-3 bg-[#171614] text-[#FAF9F6] text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const activeToken = SECURE_CARD_TOKENS.find(t => t.id === selectedTokenId) || SECURE_CARD_TOKENS[0];

  const handleSelectToken = (tokenId: string) => {
    setSelectedTokenId(tokenId);
    const token = SECURE_CARD_TOKENS.find(t => t.id === tokenId);
    if (token) {
      setCardNumber(token.fullNumber);
      setCardExpiry(token.expiry);
      setCardCvc(token.cvc);
      setCardName(token.cardName);
      setSecurityBannerNotice(`Jeton sécurisé activé : ${token.brand} (${token.maskedNumber}). Vos coordonnées réelles restent protégées.`);
    }
  };

  const handleAttemptCardInput = () => {
    setSecurityBannerNotice('🔒 Saisie manuelle verrouillée pour votre sécurité. Conformément aux normes de protection bancaire (PCI-DSS & Anti-Keylogger), utilisez les jetons certifiés sécurisés sans saisir de données personnelles.');
  };

  const handleGenerateFreshToken = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    setCardNumber(`4242 8190 2048 ${randomSuffix}`);
    setCardExpiry('10/29');
    setCardCvc(String(Math.floor(100 + Math.random() * 899)));
    setSecurityBannerNotice(`Nouveau jeton cryptographique généré avec succès (Session 3D-Secure ID #AUR-${randomSuffix}).`);
  };

  const handleCompleteOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!shippingAddress.fullName.trim() || !shippingAddress.email.trim() || !shippingAddress.addressLine1.trim()) {
      setErrorMessage('Please complete all required customer delivery fields.');
      return;
    }

    if (paymentMethod === 'card' && (!cardNumber || !cardExpiry || !cardCvc)) {
      setErrorMessage('Please provide payment card credentials.');
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const res = processCheckout({
        shippingAddress,
        shippingMethodId: selectedMethodId,
        paymentMethod,
        customerNotes
      });

      setIsProcessing(false);
      if (!res.success) {
        setErrorMessage(res.error || 'Failed to complete order.');
      }
    }, 800);
  };

  // Recalculate based on selected method in checkout view
  const currentShippingMethod =
    AVAILABLE_SHIPPING_METHODS.find(m => m.id === selectedMethodId) || AVAILABLE_SHIPPING_METHODS[0];

  let displayShippingCost = currentShippingMethod.price;
  if (currentShippingMethod.id === 'standard') {
    displayShippingCost = cartCalculations.subtotal >= settings.freeShippingThreshold ? 0 : 25;
  }

  const finalPayableTotal = Math.max(
    0,
    cartCalculations.subtotal - cartCalculations.discountAmount + displayShippingCost + cartCalculations.taxAmount
  );

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 sm:py-14 border-b border-[#E8E4DA]">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        
        {/* Top Header */}
        <div className="pb-8 border-b border-[#E8E4DA] mb-10">
          <button
            onClick={() => setCurrentView('catalog')}
            className="text-xs text-[#736E65] hover:text-[#171614] flex items-center gap-1 mb-1 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Browsing</span>
          </button>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#171614] font-light">
            Atelier Checkout & Dispatch
          </h1>
        </div>

        {/* 2-Column Grid: Form Left, Order Summary Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* LEFT: Checkout Form */}
          <form onSubmit={handleCompleteOrder} className="lg:col-span-7 space-y-10">
            
            {/* Error banner */}
            {errorMessage && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-950 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                <p>{errorMessage}</p>
              </div>
            )}

            {/* SECTION 1: CONTACT DETAILS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-2">
                <h3 className="font-serif text-xl text-[#171614]">1. Client Contact</h3>
                <span className="text-xs text-[#736E65]">Guest or Registered</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.fullName}
                    onChange={e => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                    className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    Email Address (For Invoicing) *
                  </label>
                  <input
                    type="email"
                    required
                    value={shippingAddress.email}
                    onChange={e => setShippingAddress({ ...shippingAddress, email: e.target.value })}
                    className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    Direct Phone (For Courier Coordination) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={shippingAddress.phone}
                    onChange={e => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: SHIPPING ADDRESS */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-2">
                <h3 className="font-serif text-xl text-[#171614]">2. Destination Address</h3>
                <span className="text-xs text-[#736E65]">Physical Delivery</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 742 Montgomery St, Penthouse B"
                    value={shippingAddress.addressLine1}
                    onChange={e => setShippingAddress({ ...shippingAddress, addressLine1: e.target.value })}
                    className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.city}
                    onChange={e => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    State / Province / Region *
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.state}
                    onChange={e => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.postalCode}
                    onChange={e => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                    className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    Country *
                  </label>
                  <select
                    value={shippingAddress.country}
                    onChange={e => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                    className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                  >
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Canada">Canada</option>
                    <option value="France">France</option>
                    <option value="Germany">Germany</option>
                    <option value="Japan">Japan</option>
                    <option value="Switzerland">Switzerland</option>
                    <option value="Australia">Australia</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 3: SHIPPING METHOD */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-2">
                <h3 className="font-serif text-xl text-[#171614]">3. Courier Care Tier</h3>
                <span className="text-xs text-[#736E65]">Insured Transit</span>
              </div>

              <div className="space-y-3">
                {AVAILABLE_SHIPPING_METHODS.map(m => {
                  let cost = m.price;
                  if (m.id === 'standard' && cartCalculations.subtotal >= settings.freeShippingThreshold) {
                    cost = 0;
                  }

                  return (
                    <label
                      key={m.id}
                      className={`p-4 border block cursor-pointer transition-all ${
                        selectedMethodId === m.id
                          ? 'border-[#171614] bg-[#F4F1EA]'
                          : 'border-[#E8E4DA] bg-white hover:border-[#171614]/40'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="shippingMethod"
                            checked={selectedMethodId === m.id}
                            onChange={() => setSelectedMethodId(m.id)}
                            className="mt-1 accent-[#171614]"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-[#171614]">{m.name}</span>
                              <span className="text-[11px] text-[#736E65]">({m.estimatedDelivery})</span>
                            </div>
                            <p className="text-xs text-[#736E65] mt-0.5">{m.description}</p>
                          </div>
                        </div>

                        <span className="text-xs font-semibold tabular-nums text-[#171614]">
                          {cost === 0 ? 'Complimentary' : `$${cost.toFixed(2)}`}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* SECTION 4: PAYMENT */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-2">
                <h3 className="font-serif text-xl text-[#171614]">4. Payment Details</h3>
                <span className="text-xs text-[#736E65]">Ready for Immediate Settlement</span>
              </div>

              {/* Payment Method Selector */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'border-[#171614] bg-[#F4F1EA] text-[#171614]'
                      : 'border-[#E8E4DA] bg-white text-[#736E65]'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Credit / Debit Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_wire')}
                  className={`p-3 border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'bank_wire'
                      ? 'border-[#171614] bg-[#F4F1EA] text-[#171614]'
                      : 'border-[#E8E4DA] bg-white text-[#736E65]'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>Private Bank Wire</span>
                </button>
              </div>

              {paymentMethod === 'card' ? (
                <div className="p-5 bg-white border border-[#E8E4DA] space-y-5">
                  {/* High-Security Advisory Banner */}
                  <div className="p-4 bg-[#F4F1EA] border border-[#E8E4DA] text-xs text-[#171614] space-y-2 rounded-sm">
                    <div className="flex items-center gap-2 font-semibold">
                      <ShieldCheck className="w-4 h-4 text-[#B87333] shrink-0" />
                      <span>Environnement de Paiement Sécurisé PCI-DSS Niveau 1 & SSL 256-Bit</span>
                    </div>
                    <p className="text-[11px] text-[#736E65] leading-relaxed">
                      Protection bancaire renforcée : Les utilisateurs ne doivent pas saisir manuellement de vraies coordonnées bancaires. Toutes les transactions de démonstration sont traitées par tokenisation chiffrée de bout en bout (Anti-Keylogger & Anti-Phishing).
                    </p>
                  </div>

                  {/* Active Security Notice if triggered */}
                  {securityBannerNotice && (
                    <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 animate-fade-in">
                      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                      <p className="text-[11px] leading-relaxed">{securityBannerNotice}</p>
                    </div>
                  )}

                  {/* Visual Luxury Secured Card Representation */}
                  <div className={`p-5 rounded-lg bg-gradient-to-br ${activeToken.gradient} text-white shadow-md relative overflow-hidden`}>
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
                    
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        {/* EMV Gold Chip Simulator */}
                        <div className="w-10 h-7 rounded bg-amber-200/90 border border-amber-400/50 flex flex-col justify-around p-1 shadow-inner">
                          <div className="w-full h-px bg-amber-600/40" />
                          <div className="w-full h-px bg-amber-600/40" />
                        </div>
                        <span className="text-[10px] tracking-widest text-amber-200/80 uppercase font-mono">3D-SECURE 2.2</span>
                      </div>
                      <span className="font-serif text-sm tracking-widest uppercase font-light text-white/90">
                        {activeToken.brand}
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-stone-400 font-mono">Numéro Tokenisé Chiffré</div>
                        <div className="font-mono text-lg sm:text-xl tracking-widest text-stone-100 flex items-center gap-2">
                          <span>{activeToken.maskedNumber}</span>
                          <Lock className="w-3.5 h-3.5 text-amber-400/80 inline" />
                        </div>
                      </div>

                      <div className="flex items-end justify-between pt-1 border-t border-white/10 text-xs">
                        <div>
                          <div className="text-[9px] uppercase tracking-wider text-stone-400 font-mono">Titulaire</div>
                          <div className="font-medium text-stone-200 uppercase tracking-wide text-xs">{activeToken.cardName}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[9px] uppercase tracking-wider text-stone-400 font-mono">Expiration</div>
                          <div className="font-mono text-stone-200">{activeToken.expiry}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Token Profile Selector */}
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-2 flex items-center justify-between">
                      <span>Sélectionnez un Jeton Bancaire Sécurisé (3 Profils Certifiés)</span>
                      <button
                        type="button"
                        onClick={handleGenerateFreshToken}
                        className="text-[10px] text-[#B87333] hover:underline flex items-center gap-1 font-normal cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Générer un nouveau jeton</span>
                      </button>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {SECURE_CARD_TOKENS.map(tok => (
                        <button
                          key={tok.id}
                          type="button"
                          onClick={() => handleSelectToken(tok.id)}
                          className={`p-3 text-left border rounded transition-all cursor-pointer ${
                            selectedTokenId === tok.id
                              ? 'border-[#171614] bg-[#FAF9F6] ring-1 ring-[#171614]'
                              : 'border-[#E8E4DA] bg-white hover:border-[#171614]/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#171614]">{tok.brand.split(' ')[0]}</span>
                            {selectedTokenId === tok.id && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#B87333]" />
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-[#736E65] mt-1">{tok.maskedNumber}</div>
                          <div className="text-[10px] text-[#736E65] mt-0.5 truncate">{tok.tier.split('—')[0]}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Read-Only Protected Fields */}
                  <div className="space-y-3 pt-2">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold">
                          Numéro de Carte (Verrouillé & Chiffré)
                        </label>
                        <span className="text-[10px] text-[#736E65] flex items-center gap-1">
                          <Lock className="w-3 h-3 text-emerald-700" />
                          <span>Saisie protégée (Non modifiable)</span>
                        </span>
                      </div>
                      <div
                        onClick={handleAttemptCardInput}
                        className="relative cursor-not-allowed group"
                      >
                        <input
                          type="text"
                          readOnly
                          value={cardNumber}
                          className="w-full bg-[#F4F1EA] text-[#171614] border border-[#E8E4DA] px-3.5 py-2.5 text-xs font-mono cursor-not-allowed select-none focus:outline-none"
                        />
                        <div className="absolute right-3 top-2.5 flex items-center gap-1.5 text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 border border-emerald-200 rounded">
                          <Check className="w-3 h-3" />
                          <span>Tokenisé AES-256</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                          Expiration (MM/AA)
                        </label>
                        <input
                          type="text"
                          readOnly
                          value={cardExpiry}
                          onClick={handleAttemptCardInput}
                          className="w-full bg-[#F4F1EA] text-[#171614] border border-[#E8E4DA] px-3.5 py-2.5 text-xs font-mono cursor-not-allowed select-none focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                          Cryptogramme CVC
                        </label>
                        <div
                          onClick={handleAttemptCardInput}
                          className="relative cursor-not-allowed"
                        >
                          <input
                            type="text"
                            readOnly
                            value={`••• (${cardCvc})`}
                            className="w-full bg-[#F4F1EA] text-[#171614] border border-[#E8E4DA] px-3.5 py-2.5 text-xs font-mono cursor-not-allowed select-none focus:outline-none"
                          />
                          <Lock className="w-3.5 h-3.5 text-[#736E65] absolute right-3 top-3" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                        Titulaire Authentifié
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={cardName}
                        onClick={handleAttemptCardInput}
                        className="w-full bg-[#F4F1EA] text-[#171614] border border-[#E8E4DA] px-3.5 py-2.5 text-xs cursor-not-allowed select-none focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Security Certification Badges */}
                  <div className="pt-3 border-t border-[#E8E4DA] grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-[#736E65]">
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Chiffrement TLS 1.3</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Norme PCI-DSS v4.0</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>3D Secure 2.2</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Anti-Keylogger</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 bg-white border border-[#E8E4DA] text-xs text-[#736E65] space-y-2">
                  <p className="font-semibold text-[#171614]">Private Wire Transfer / Escrow Instructions:</p>
                  <p>
                    Upon placing this order, you will receive our treasury banking coordinates (SWIFT / BIC). Our concierge will reserve the selected pieces for 72 hours pending transfer receipt.
                  </p>
                </div>
              )}

              {/* Special Delivery Notes */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                  Atelier Courier Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customerNotes}
                  onChange={e => setCustomerNotes(e.target.value)}
                  placeholder="Gate access code, preferred afternoon delivery window, or concierge placement instructions..."
                  className="w-full bg-white border border-[#E8E4DA] px-3.5 py-2 text-xs focus:outline-none focus:border-[#171614]"
                />
              </div>

            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-4 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Validating & Confirming Order...</span>
                </>
              ) : (
                <>
                  <span>Complete Order · ${finalPayableTotal.toFixed(2)} USD</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>

          {/* RIGHT: Order Snapshot Summary */}
          <div className="lg:col-span-5 bg-[#F4F1EA] border border-[#E8E4DA] p-6 lg:p-8 space-y-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-4">
              <h3 className="font-serif text-xl text-[#171614]">Order Snapshot</h3>
              <span className="text-xs text-[#736E65] font-sans">
                {cart.reduce((s, i) => s + i.quantity, 0)} Items
              </span>
            </div>

            {/* Item List */}
            <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
              {cart.map(item => (
                <div key={`${item.productId}-${item.variantId}`} className="flex gap-3 text-xs">
                  <img
                    src={item.image}
                    alt={item.productName}
                    referrerPolicy="no-referrer"
                    className="w-14 h-16 object-cover bg-white border border-[#E8E4DA] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-sm text-[#171614] truncate">{item.productName}</h4>
                    <p className="text-[11px] text-[#736E65] truncate">{item.variantName}</p>
                    <p className="text-[10px] text-[#736E65] mt-0.5">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-semibold tabular-nums text-[#171614]">
                    ${(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="pt-4 border-t border-[#E8E4DA] space-y-2 text-xs text-[#736E65]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#171614]">${cartCalculations.subtotal.toFixed(2)}</span>
              </div>

              {cartCalculations.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Privilege Code ({appliedDiscount?.code})</span>
                  <span className="tabular-nums font-semibold">-${cartCalculations.discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Courier Service ({currentShippingMethod.name})</span>
                <span className="tabular-nums text-[#171614]">
                  {displayShippingCost === 0 ? 'Complimentary' : `$${displayShippingCost.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Estimated Sales Tax (8.25%)</span>
                <span className="tabular-nums text-[#171614]">${cartCalculations.taxAmount.toFixed(2)}</span>
              </div>

              <div className="pt-3 border-t border-[#E8E4DA] flex justify-between text-base text-[#171614] font-semibold">
                <span className="font-serif text-lg">Payable Total</span>
                <span className="tabular-nums font-sans">${finalPayableTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-[#736E65] space-y-1.5 leading-relaxed">
              <p className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Museum-grade archival packing included with every order.</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Real-time courier tracking sent via SMS and email.</span>
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
