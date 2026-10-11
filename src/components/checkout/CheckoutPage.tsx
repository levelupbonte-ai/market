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
  ArrowLeft
} from 'lucide-react';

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

  if (cart.length === 0) {
    return (
      <div className="py-24 max-w-md mx-auto text-center px-4 space-y-4">
        <h2 className="font-serif text-2xl text-[#171614]">Your Shopping Bag is Empty</h2>
        <p className="text-xs text-[#736E65]">
          Please select curations from our catalog before proceeding to checkout.
        </p>
        <button
          onClick={() => setCurrentView('catalog')}
          className="px-6 py-3 bg-[#171614] text-[#FAF9F6] text-xs font-semibold uppercase tracking-wider"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  // Form State
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: user.savedAddresses[0]?.fullName || user.fullName || 'Julian Vance',
    email: user.savedAddresses[0]?.email || user.email || 'julian.vance@atelier-client.com',
    phone: user.savedAddresses[0]?.phone || '+1 (212) 555-0199',
    addressLine1: user.savedAddresses[0]?.addressLine1 || '450 West 14th Street, Apt 11A',
    addressLine2: '',
    city: user.savedAddresses[0]?.city || 'New York',
    state: user.savedAddresses[0]?.state || 'NY',
    postalCode: user.savedAddresses[0]?.postalCode || '10014',
    country: user.savedAddresses[0]?.country || 'United States'
  });

  const [selectedMethodId, setSelectedMethodId] = useState<string>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank_wire' | 'cash_on_delivery'>('card');

  // Pre-filled Card Inputs Ready for Instant Checkout
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('842');
  const [cardName, setCardName] = useState(shippingAddress.fullName || 'Julian Vance');
  const [customerNotes, setCustomerNotes] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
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
                <div className="p-5 bg-white border border-[#E8E4DA] space-y-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="4242 •••• •••• 4242"
                      value={cardNumber}
                      onChange={e => setCardNumber(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#E8E4DA] px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[#171614]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        placeholder="12/28"
                        value={cardExpiry}
                        onChange={e => setCardExpiry(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#E8E4DA] px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[#171614]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                        Security CVC
                      </label>
                      <input
                        type="text"
                        placeholder="842"
                        value={cardCvc}
                        onChange={e => setCardCvc(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-[#E8E4DA] px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-[#171614]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={e => setCardName(e.target.value)}
                      className="w-full bg-[#FAF9F6] border border-[#E8E4DA] px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#171614]"
                    />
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
