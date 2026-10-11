import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  CheckCircle2,
  Package,
  Printer,
  Mail,
  ArrowRight,
  ShieldCheck,
  Clock,
  ExternalLink,
  X
} from 'lucide-react';

export const OrderConfirmationModal: React.FC = () => {
  const { lastConfirmedOrder, setCurrentView, settings } = useStore();
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  if (!lastConfirmedOrder) return null;

  const order = lastConfirmedOrder;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Top Success Badge */}
        <div className="p-8 sm:p-10 bg-[#F4F1EA] border border-[#E8E4DA] text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#171614] text-[#FAF9F6] flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 stroke-[1.5]" />
          </div>

          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest text-[#B87333] font-sans font-semibold">
              Payment Authorized & Order Sealed
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#171614] font-light">
              Thank You for Your Patronage
            </h1>
            <p className="text-xs text-[#736E65] font-sans">
              Order Reference: <strong className="text-[#171614] font-mono font-semibold">{order.orderNumber}</strong>
            </p>
          </div>

          <p className="text-xs text-[#736E65] max-w-lg mx-auto leading-relaxed">
            A confirmation receipt and courier tracking dispatch have been transmitted to{' '}
            <strong className="text-[#171614]">{order.customer.email}</strong>. Your items are being prepared with protective packaging for insured transit.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-white border border-[#E8E4DA] text-xs text-[#171614] font-medium hover:bg-[#FAF9F6] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Official Invoice</span>
            </button>

            <button
              onClick={() => setShowEmailPreview(true)}
              className="px-4 py-2 bg-white border border-[#E8E4DA] text-xs text-[#171614] font-medium hover:bg-[#FAF9F6] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Preview Confirmation Email</span>
            </button>
          </div>
        </div>

        {/* Live Order Timeline Tracker */}
        <div className="p-6 sm:p-8 bg-white border border-[#E8E4DA] space-y-6">
          <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-4">
            <h3 className="font-serif text-xl text-[#171614]">Fulfillment Lifecycle</h3>
            <span className="text-xs font-mono text-[#736E65]">Status: {order.orderStatus.toUpperCase()}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
            <div className="p-4 bg-[#F4F1EA] border border-[#171614] space-y-1">
              <span className="text-[10px] font-semibold tracking-wider uppercase text-[#171614] block">Step 1</span>
              <p className="font-serif text-sm text-[#171614]">Order Confirmed</p>
              <span className="text-[10px] text-emerald-800 font-medium">Completed</span>
            </div>

            <div className="p-4 bg-[#FAF9F6] border border-[#E8E4DA] space-y-1">
              <span className="text-[10px] font-semibold tracking-wider uppercase text-[#736E65] block">Step 2</span>
              <p className="font-serif text-sm text-[#171614]">Studio Inspection</p>
              <span className="text-[10px] text-[#B87333] font-medium">In Preparation</span>
            </div>

            <div className="p-4 bg-[#FAF9F6] border border-[#E8E4DA] space-y-1">
              <span className="text-[10px] font-semibold tracking-wider uppercase text-[#736E65] block">Step 3</span>
              <p className="font-serif text-sm text-[#736E65]">Courier Dispatch</p>
              <span className="text-[10px] text-[#736E65]">Next 24h</span>
            </div>

            <div className="p-4 bg-[#FAF9F6] border border-[#E8E4DA] space-y-1">
              <span className="text-[10px] font-semibold tracking-wider uppercase text-[#736E65] block">Step 4</span>
              <p className="font-serif text-sm text-[#736E65]">White-Glove Placement</p>
              <span className="text-[10px] text-[#736E65]">{order.shippingMethod.estimatedDelivery}</span>
            </div>
          </div>
        </div>

        {/* Order Details & Summary Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Destination & Courier Info */}
          <div className="p-6 bg-white border border-[#E8E4DA] space-y-4 text-xs">
            <h4 className="font-serif text-lg text-[#171614] border-b border-[#E8E4DA] pb-2">
              Dispatch Destination
            </h4>
            <div className="space-y-1 text-[#736E65] font-sans">
              <p className="font-medium text-[#171614]">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="pt-2 text-[#171614]">Tel: {order.shippingAddress.phone}</p>
            </div>

            <div className="pt-3 border-t border-[#E8E4DA] space-y-1">
              <p className="font-semibold text-[#171614]">Courier Service:</p>
              <p className="text-[#736E65]">{order.shippingMethod.name} ({order.shippingMethod.estimatedDelivery})</p>
              {order.trackingNumber && (
                <p className="font-mono text-emerald-800">Tracking: {order.trackingNumber}</p>
              )}
            </div>
          </div>

          {/* Itemized Snapshot & Total */}
          <div className="p-6 bg-white border border-[#E8E4DA] space-y-4 text-xs">
            <h4 className="font-serif text-lg text-[#171614] border-b border-[#E8E4DA] pb-2">
              Items Snapshot
            </h4>
            <div className="space-y-3">
              {order.items.map(item => (
                <div key={`${item.productId}-${item.variantId}`} className="flex justify-between items-center">
                  <div>
                    <p className="font-serif text-sm text-[#171614]">{item.productName}</p>
                    <p className="text-[11px] text-[#736E65]">{item.variantName} × {item.quantity}</p>
                  </div>
                  <span className="font-semibold tabular-nums text-[#171614]">
                    ${(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E8E4DA] space-y-1.5 text-[#736E65]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#171614]">${order.subtotal.toFixed(2)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-800">
                  <span>Privilege Code ({order.discountCode})</span>
                  <span className="tabular-nums">-${order.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="tabular-nums text-[#171614]">
                  {order.shippingCost === 0 ? 'Complimentary' : `$${order.shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax (8.25%)</span>
                <span className="tabular-nums text-[#171614]">${order.taxAmount.toFixed(2)}</span>
              </div>
              <div className="pt-2 border-t border-[#E8E4DA] flex justify-between text-sm font-semibold text-[#171614]">
                <span className="font-serif text-base">Settled Total</span>
                <span className="tabular-nums">${order.total.toFixed(2)} USD</span>
              </div>
            </div>
          </div>

        </div>

        {/* Back to Home CTA */}
        <div className="text-center pt-4">
          <button
            onClick={() => {
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-8 py-3.5 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-colors"
          >
            Return to Storefront
          </button>
        </div>

      </div>

      {/* TRANSACTIONAL EMAIL PREVIEW MODAL */}
      {showEmailPreview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full border border-[#E8E4DA] shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-4">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#B87333]" />
                <h3 className="font-serif text-xl text-[#171614]">Transactional Dispatch Preview</h3>
              </div>
              <button
                onClick={() => setShowEmailPreview(false)}
                className="text-[#736E65] hover:text-[#171614]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-[#736E65] space-y-2 border-b border-[#E8E4DA] pb-4">
              <p><strong>From:</strong> concierge@aurelia-atelier.com</p>
              <p><strong>To:</strong> {order.customer.email}</p>
              <p><strong>Subject:</strong> Order Confirmation #{order.orderNumber} · AURELIA Atelier</p>
            </div>

            <div className="space-y-4 text-xs text-[#171614] leading-relaxed">
              <p className="font-serif text-lg">Dear {order.customer.name},</p>
              <p>
                We have received your order and confirmed payment. Your curations are being prepared with protective packaging for safe transit.
              </p>

              <div className="p-4 bg-[#F4F1EA] space-y-2">
                <p className="font-semibold">Order #{order.orderNumber}</p>
                {order.items.map(i => (
                  <p key={i.productId} className="text-[#736E65]">
                    • {i.productName} ({i.variantName}) × {i.quantity} — ${(i.price * i.quantity).toLocaleString()}
                  </p>
                ))}
                <p className="pt-2 font-semibold">Total Paid: ${order.total.toFixed(2)} USD</p>
              </div>

              <p className="text-[#736E65]">
                Shipping to: {order.shippingAddress.addressLine1}, {order.shippingAddress.city}, {order.shippingAddress.country}
              </p>
              <p className="text-[#736E65]">
                Our private concierge is available at {settings.supportEmail} if you require bespoke interior scheduling.
              </p>
            </div>

            <button
              onClick={() => setShowEmailPreview(false)}
              className="w-full py-2.5 bg-[#171614] text-[#FAF9F6] text-xs font-semibold uppercase tracking-wider"
            >
              Close Email Preview
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
