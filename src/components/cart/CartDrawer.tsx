import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { X, Trash2, ArrowRight, ShieldCheck, Tag, Plus, Minus, Check } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    cartCalculations,
    updateCartQuantity,
    removeFromCart,
    applyDiscountCode,
    removeDiscountCode,
    appliedDiscount,
    settings,
    setCurrentView
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setPromoError(null);
    const result = applyDiscountCode(promoInput.trim());
    if (!result.success) {
      setPromoError(result.message);
    } else {
      setPromoInput('');
    }
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setCurrentView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Free shipping threshold math
  const freeThreshold = settings.freeShippingThreshold;
  const remainingForFreeShipping = Math.max(0, freeThreshold - cartCalculations.subtotal);
  const freeShippingProgress = Math.min(100, (cartCalculations.subtotal / freeThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-black/45 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FAF9F6] border-l border-[#E8E4DA] shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
          
          {/* Header */}
          <div className="p-6 border-b border-[#E8E4DA] flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl text-[#171614] font-light">Shopping Bag</h2>
              <span className="text-xs text-[#736E65] font-sans">
                {cart.length === 0 ? 'Empty' : `${cart.reduce((s, i) => s + i.quantity, 0)} items selected`}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-[#736E65] hover:text-[#171614] transition-colors"
              aria-label="Close bag"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          {cart.length > 0 && (
            <div className="bg-[#F4F1EA] px-6 py-3 border-b border-[#E8E4DA] text-xs">
              {remainingForFreeShipping > 0 ? (
                <p className="text-[#736E65]">
                  Add <strong className="text-[#171614] font-semibold">${remainingForFreeShipping.toFixed(0)}</strong> more to receive complimentary insured courier delivery.
                </p>
              ) : (
                <p className="text-emerald-800 font-medium flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>Complimentary insured courier delivery unlocked.</span>
                </p>
              )}
              <div className="w-full bg-[#E8E4DA] h-1.5 mt-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#171614] h-full transition-all duration-500"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#F4F1EA] border border-[#E8E4DA] flex items-center justify-center text-[#736E65]">
                  <Tag className="w-6 h-6 stroke-[1.25]" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-xl text-[#171614]">Your bag is currently empty</h3>
                  <p className="text-xs text-[#736E65] max-w-xs leading-relaxed">
                    Explore our curated furniture, ambient lighting, and hand-carved stoneware vessels.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setCurrentView('catalog');
                  }}
                  className="px-6 py-3 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-colors"
                >
                  Explore Collection
                </button>
              </div>
            ) : (
              cart.map(item => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex gap-4 pb-6 border-b border-[#E8E4DA] last:border-b-0"
                >
                  {/* Thumbnail */}
                  <div className="w-20 h-24 bg-[#F4F1EA] border border-[#E8E4DA] overflow-hidden shrink-0">
                    <img
                      src={item.image}
                      alt={item.productName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="font-serif text-base text-[#171614] line-clamp-1">
                          {item.productName}
                        </h4>
                        <span className="font-sans text-xs font-semibold tabular-nums text-[#171614]">
                          ${(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#736E65] font-sans mt-0.5 line-clamp-1">
                        Finish: {item.variantName}
                      </p>
                      <p className="text-[10px] text-[#736E65]/70 font-mono mt-0.5">
                        SKU: {item.sku}
                      </p>
                    </div>

                    {/* Quantity Stepper & Remove */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center border border-[#E8E4DA] bg-white">
                        <button
                          onClick={() => updateCartQuantity(item.productId, item.variantId, item.quantity - 1)}
                          className="p-1.5 hover:bg-[#F4F1EA] text-[#736E65] hover:text-[#171614] transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-medium tabular-nums text-[#171614]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.productId, item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1.5 hover:bg-[#F4F1EA] text-[#736E65] hover:text-[#171614] disabled:opacity-30 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        className="text-[11px] text-[#736E65] hover:text-rose-700 transition-colors flex items-center gap-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Bottom Summary & Checkout */}
          {cart.length > 0 && (
            <div className="p-6 bg-[#FAF9F6] border-t border-[#E8E4DA] space-y-4">
              
              {/* Promo Code Input */}
              <div>
                {appliedDiscount ? (
                  <div className="flex items-center justify-between p-2.5 bg-[#F4F1EA] border border-[#E8E4DA] text-xs">
                    <div className="flex items-center gap-2">
                      <Tag className="w-3.5 h-3.5 text-[#B87333]" />
                      <span className="font-semibold text-[#171614]">{appliedDiscount.code}</span>
                      <span className="text-[#736E65]">(-${cartCalculations.discountAmount.toFixed(2)})</span>
                    </div>
                    <button
                      onClick={removeDiscountCode}
                      className="text-xs text-[#736E65] hover:text-[#171614] underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="space-y-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={e => setPromoInput(e.target.value)}
                        placeholder="Promotional code (e.g. ATELIER10)"
                        className="flex-1 uppercase bg-white border border-[#E8E4DA] px-3 py-2 text-xs text-[#171614] placeholder-stone-400 focus:outline-none focus:border-[#171614]"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 bg-[#F4F1EA] border border-[#E8E4DA] text-xs font-semibold uppercase hover:bg-[#E8E4DA] transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                    {promoError && (
                      <p className="text-[11px] text-rose-700">{promoError}</p>
                    )}
                  </form>
                )}
              </div>

              {/* Cost Breakdown */}
              <div className="space-y-1.5 text-xs text-[#736E65] font-sans">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-[#171614]">${cartCalculations.subtotal.toFixed(2)}</span>
                </div>

                {cartCalculations.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Privilege Discount ({appliedDiscount?.code})</span>
                    <span className="tabular-nums font-medium">-${cartCalculations.discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Estimated Shipping</span>
                  <span className="tabular-nums text-[#171614]">
                    {cartCalculations.shippingCost === 0 ? 'Complimentary' : `$${cartCalculations.shippingCost.toFixed(2)}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Estimated Tax ({((settings.taxRate) * 100).toFixed(2)}%)</span>
                  <span className="tabular-nums text-[#171614]">${cartCalculations.taxAmount.toFixed(2)}</span>
                </div>

                <div className="pt-2 border-t border-[#E8E4DA] flex justify-between text-sm text-[#171614] font-semibold">
                  <span className="font-serif text-base">Estimated Total</span>
                  <span className="tabular-nums text-base">${cartCalculations.total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-4 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <span>Proceed to Secure Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#736E65] uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B87333]" />
                <span>30-Day Atelier Return Privilege</span>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
