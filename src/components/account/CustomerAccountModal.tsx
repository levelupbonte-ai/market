import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { ShippingAddress } from '../../types';
import {
  X,
  Package,
  Heart,
  MapPin,
  User,
  Search,
  Plus,
  Trash2,
  ArrowRight,
  ShoppingBag,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

export const CustomerAccountModal: React.FC = () => {
  const {
    isAccountModalOpen,
    setIsAccountModalOpen,
    user,
    isAuthenticated,
    orders,
    wishlist,
    products,
    toggleWishlist,
    addToCart,
    openAuthPage,
    logoutAccount,
    addSavedAddress,
    showToast
  } = useStore();

  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist' | 'addresses' | 'tracking'>('orders');
  const [trackingInput, setTrackingInput] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<any>(null);

  // Address form state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState<ShippingAddress>({
    fullName: user.id === 'guest' ? '' : user.fullName,
    email: user.id === 'guest' ? '' : user.email,
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States'
  });

  if (!isAccountModalOpen) return null;

  const userOrders = orders.filter(
    o => o.customer.email.toLowerCase() === user.email.toLowerCase() || (o.customer.id && o.customer.id === user.id)
  );

  const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

  const handleTrackLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackingInput.trim().toUpperCase();
    const found = orders.find(o => o.orderNumber.toUpperCase() === cleaned || o.id === trackingInput.trim());
    if (found) {
      setSearchedOrder(found);
    } else {
      setSearchedOrder('not-found');
    }
  };

  const handleReorder = (order: any) => {
    let addedCount = 0;
    for (const item of order.items) {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        const variant = prod.variants.find(v => v.id === item.variantId) || prod.variants[0];
        if (variant && variant.inventoryQuantity > 0) {
          addToCart(prod, variant, 1);
          addedCount++;
        }
      }
    }
    setIsAccountModalOpen(false);
    showToast('Items Added', `${addedCount} items added to your shopping bag.`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsAccountModalOpen(false)}
        className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-8">
        <div className="w-screen max-w-2xl bg-[#FAF9F6] border-l border-[#E8E4DA] shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
          
          {/* Header */}
          <div className="p-6 border-b border-[#E8E4DA] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif text-2xl text-[#171614] font-light">My Account</h2>
                <span className="text-[10px] uppercase tracking-widest text-[#B87333] font-semibold bg-[#F4F1EA] px-2 py-0.5 border border-[#E8E4DA]">
                  {isAuthenticated ? 'Session Locale Active' : 'Mode Visiteur'}
                </span>
              </div>
              <p className="text-xs text-[#736E65] font-sans mt-0.5 truncate">
                {user.fullName} · {user.email}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {isAuthenticated ? (
                <button
                  onClick={logoutAccount}
                  className="px-3 py-1.5 border border-[#E8E4DA] bg-white hover:bg-[#F4F1EA] text-[11px] font-semibold uppercase tracking-wider text-[#171614] transition-colors cursor-pointer"
                >
                  Déconnexion
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsAccountModalOpen(false);
                    openAuthPage('login');
                  }}
                  className="px-3 py-1.5 bg-[#171614] text-white hover:bg-[#2E2B27] text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Connexion / Créer
                </button>
              )}
              <button
                onClick={() => setIsAccountModalOpen(false)}
                className="p-2 text-[#736E65] hover:text-[#171614] transition-colors cursor-pointer"
                aria-label="Close client portal"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-[#E8E4DA] px-6 bg-[#F4F1EA]">
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-3 px-3 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'orders'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Orders ({userOrders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('wishlist')}
              className={`py-3 px-3 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'wishlist'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Curated Wishlist ({wishlist.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('addresses')}
              className={`py-3 px-3 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'addresses'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Addresses</span>
            </button>

            <button
              onClick={() => setActiveTab('tracking')}
              className={`py-3 px-3 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'tracking'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Track Order</span>
            </button>
          </div>

          {/* Tab Content Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* TAB 1: ORDER HISTORY */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                {userOrders.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <Package className="w-8 h-8 text-[#736E65] mx-auto stroke-[1.25]" />
                    <p className="text-xs text-[#736E65]">No commission orders on record yet.</p>
                  </div>
                ) : (
                  userOrders.map(order => (
                    <div key={order.id} className="p-5 bg-white border border-[#E8E4DA] space-y-4">
                      <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-3">
                        <div>
                          <span className="font-mono text-xs font-semibold text-[#171614]">
                            #{order.orderNumber}
                          </span>
                          <span className="text-[11px] text-[#736E65] ml-2">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 bg-[#F4F1EA] text-[#171614] border border-[#E8E4DA]">
                          {order.orderStatus}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {order.items.map(item => (
                          <div key={`${item.productId}-${item.variantId}`} className="flex justify-between text-xs">
                            <span className="text-[#171614]">
                              {item.productName} ({item.variantName}) × {item.quantity}
                            </span>
                            <span className="font-semibold tabular-nums text-[#171614]">
                              ${(item.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>

                      {order.trackingNumber && (
                        <div className="p-2.5 bg-[#F4F1EA] text-xs text-[#736E65] flex items-center justify-between">
                          <span>Courier Tracking:</span>
                          <span className="font-mono font-semibold text-emerald-800">{order.trackingNumber}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-[#E8E4DA] text-xs">
                        <span className="font-semibold text-[#171614]">
                          Total Paid: ${order.total.toFixed(2)} USD
                        </span>
                        <button
                          onClick={() => handleReorder(order)}
                          className="text-xs text-[#171614] hover:text-[#B87333] underline font-medium"
                        >
                          Reorder Items
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: CURATED WISHLIST */}
            {activeTab === 'wishlist' && (
              <div className="space-y-4">
                {wishlistedProducts.length === 0 ? (
                  <div className="text-center py-12 space-y-3">
                    <Heart className="w-8 h-8 text-[#736E65] mx-auto stroke-[1.25]" />
                    <p className="text-xs text-[#736E65]">Your personal wishlist curations are empty.</p>
                  </div>
                ) : (
                  wishlistedProducts.map(prod => (
                    <div
                      key={prod.id}
                      className="p-4 bg-white border border-[#E8E4DA] flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 object-cover border border-[#E8E4DA] shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="font-serif text-sm text-[#171614] truncate">{prod.name}</h4>
                          <span className="text-xs font-semibold tabular-nums text-[#171614]">
                            ${prod.price.toLocaleString()} USD
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            addToCart(prod, prod.variants[0], 1);
                          }}
                          className="px-3 py-1.5 bg-[#171614] text-[#FAF9F6] text-xs font-medium uppercase tracking-wider hover:bg-[#2E2B27]"
                        >
                          Add to Bag
                        </button>
                        <button
                          onClick={() => toggleWishlist(prod.id)}
                          className="p-1.5 text-stone-400 hover:text-rose-700"
                          title="Remove from wishlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: ADDRESS BOOK */}
            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-serif text-lg text-[#171614]">Saved Delivery Residences</h4>
                  <button
                    onClick={() => {
                      if (!isAuthenticated) {
                        setIsAccountModalOpen(false);
                        openAuthPage('register');
                        return;
                      }
                      setNewAddress({
                        fullName: user.fullName,
                        email: user.email,
                        phone: '',
                        addressLine1: '',
                        city: '',
                        state: '',
                        postalCode: '',
                        country: 'United States'
                      });
                      setShowAddAddress(!showAddAddress);
                    }}
                    className="text-xs font-semibold uppercase text-[#171614] hover:text-[#B87333] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAuthenticated ? 'Add New Address' : 'Créer un compte pour enregistrer'}</span>
                  </button>
                </div>

                {showAddAddress && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addSavedAddress(newAddress);
                      setShowAddAddress(false);
                      setNewAddress({
                        fullName: user.fullName,
                        email: user.email,
                        phone: '',
                        addressLine1: '',
                        city: '',
                        state: '',
                        postalCode: '',
                        country: 'United States'
                      });
                    }}
                    className="p-4 bg-[#F4F1EA] border border-[#E8E4DA] space-y-3 text-xs"
                  >
                    <input
                      type="text"
                      required
                      value={newAddress.addressLine1}
                      onChange={e => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                      placeholder="Adresse (rue, bâtiment, étage)"
                      className="w-full bg-white border border-[#E8E4DA] px-3 py-2 text-xs focus:outline-none focus:border-[#171614]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={newAddress.city}
                        onChange={e => setNewAddress({ ...newAddress, city: e.target.value })}
                        placeholder="Ville"
                        className="w-full bg-white border border-[#E8E4DA] px-3 py-2 text-xs focus:outline-none focus:border-[#171614]"
                      />
                      <input
                        type="text"
                        required
                        value={newAddress.postalCode}
                        onChange={e => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                        placeholder="Code postal"
                        className="w-full bg-white border border-[#E8E4DA] px-3 py-2 text-xs focus:outline-none focus:border-[#171614]"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddAddress(false)}
                        className="px-3 py-1.5 border border-[#E8E4DA] bg-white text-xs cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-[#171614] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </form>
                )}

                {user.savedAddresses.length === 0 ? (
                  <p className="text-xs text-[#736E65] py-4">Aucune adresse enregistrée dans cette session.</p>
                ) : (
                  user.savedAddresses.map((addr, idx) => (
                    <div key={idx} className="p-4 bg-white border border-[#E8E4DA] text-xs space-y-1">
                      <div className="flex justify-between items-start">
                        <strong className="text-[#171614] font-sans">{addr.fullName}</strong>
                        <span className="text-[10px] text-[#B87333] uppercase tracking-wider font-semibold">Primary</span>
                      </div>
                      <p className="text-[#736E65]">{addr.addressLine1}</p>
                      <p className="text-[#736E65]">{addr.city}, {addr.state} {addr.postalCode}</p>
                      <p className="text-[#736E65]">{addr.country}</p>
                      <p className="text-[#171614] pt-1">Tel: {addr.phone}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 4: TRACK ORDER */}
            {activeTab === 'tracking' && (
              <div className="space-y-6">
                <form onSubmit={handleTrackLookup} className="space-y-3">
                  <label className="block text-xs uppercase tracking-wider text-[#171614] font-semibold">
                    Enter Order Number (e.g. AUR-89210)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={trackingInput}
                      onChange={e => setTrackingInput(e.target.value)}
                      placeholder="AUR-XXXXX"
                      className="flex-1 uppercase font-mono bg-white border border-[#E8E4DA] px-3.5 py-2 text-xs focus:outline-none focus:border-[#171614]"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#171614] text-[#FAF9F6] text-xs font-semibold uppercase tracking-wider hover:bg-[#2E2B27]"
                    >
                      Track
                    </button>
                  </div>
                </form>

                {searchedOrder === 'not-found' && (
                  <p className="text-xs text-rose-700">
                    No order found matching "{trackingInput}". Please check the reference number.
                  </p>
                )}

                {searchedOrder && searchedOrder !== 'not-found' && (
                  <div className="p-5 bg-white border border-[#E8E4DA] space-y-3 text-xs animate-in fade-in">
                    <div className="flex justify-between border-b border-[#E8E4DA] pb-2">
                      <span className="font-semibold text-[#171614]">Order #{searchedOrder.orderNumber}</span>
                      <span className="font-mono text-emerald-800 font-semibold">{searchedOrder.orderStatus.toUpperCase()}</span>
                    </div>
                    <p className="text-[#736E65]">Customer: {searchedOrder.customer.name}</p>
                    <p className="text-[#736E65]">Destination: {searchedOrder.shippingAddress.city}, {searchedOrder.shippingAddress.country}</p>
                    <p className="text-[#736E65]">Total: ${searchedOrder.total.toFixed(2)} USD</p>
                    {searchedOrder.trackingNumber && (
                      <p className="text-emerald-900 font-semibold">
                        Courier Tracking: {searchedOrder.trackingNumber} ({searchedOrder.carrier})
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Footer note */}
          <div className="p-4 bg-[#F4F1EA] border-t border-[#E8E4DA] text-center text-xs text-[#736E65]">
            Need bespoke dimensions or private commissions? Contact concierge@aurelia-atelier.com
          </div>

        </div>
      </div>
    </div>
  );
};
