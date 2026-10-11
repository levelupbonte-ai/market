import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Product, ProductVariant } from '../../types';
import { ProductCard } from '../storefront/ProductCard';
import {
  Heart,
  ShoppingBag,
  ArrowLeft,
  Truck,
  RotateCcw,
  Shield,
  Star,
  Check,
  Maximize2,
  X,
  Share2,
  Plus,
  Minus
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const {
    selectedProduct,
    setCurrentView,
    addToCart,
    toggleWishlist,
    isInWishlist,
    products,
    updateProduct,
    showToast,
    openPolicyModal
  } = useStore();

  if (!selectedProduct) {
    return (
      <div className="py-24 text-center">
        <p className="text-sm text-[#736E65]">No product selected.</p>
        <button
          onClick={() => setCurrentView('catalog')}
          className="mt-4 px-6 py-2 bg-[#171614] text-[#FAF9F6] text-xs uppercase"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  // Active Variant State
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    selectedProduct.variants[0] || {
      id: 'default',
      name: 'Default',
      sku: selectedProduct.sku,
      price: selectedProduct.price,
      inventoryQuantity: selectedProduct.inventoryQuantity,
      inStock: selectedProduct.inventoryQuantity > 0
    }
  );

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(selectedProduct.images[0]);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'specs' | 'reviews'>('details');

  // Review Form state
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewText, setNewReviewText] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const wishlisted = isInWishlist(selectedProduct.id);

  const handleSelectVariant = (variant: ProductVariant) => {
    setSelectedVariant(variant);
    if (variant.image) {
      setActiveImage(variant.image);
    }
    if (quantity > variant.inventoryQuantity) {
      setQuantity(Math.max(1, variant.inventoryQuantity));
    }
  };

  const handleAddToCart = () => {
    addToCart(selectedProduct, selectedVariant, quantity);
  };

  const handleBuyNow = () => {
    addToCart(selectedProduct, selectedVariant, quantity);
    setCurrentView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Link Copied', 'Product link copied to clipboard.', 'info');
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewText.trim()) return;

    setIsSubmittingReview(true);
    const newRev = {
      id: 'rev-' + Date.now(),
      userName: newReviewAuthor.trim(),
      userLocation: newReviewCity.trim() || 'Verified Client',
      rating: newReviewRating,
      date: new Date().toISOString().split('T')[0],
      title: newReviewTitle.trim() || 'Exceptional craftsmanship',
      comment: newReviewText.trim(),
      verifiedPurchase: true
    };

    const updated = {
      ...selectedProduct,
      reviews: [newRev, ...selectedProduct.reviews]
    };
    updateProduct(updated);
    setIsSubmittingReview(false);
    setNewReviewAuthor('');
    setNewReviewCity('');
    setNewReviewTitle('');
    setNewReviewText('');
    showToast('Review Published', 'Thank you for your verified collector assessment.', 'success');
  };

  // Related products in same category
  const relatedProducts = products
    .filter(p => p.id !== selectedProduct.id && p.category === selectedProduct.category)
    .slice(0, 3);

  // Average Rating
  const avgRating =
    selectedProduct.reviews.length > 0
      ? (
          selectedProduct.reviews.reduce((sum, r) => sum + r.rating, 0) /
          selectedProduct.reviews.length
        ).toFixed(1)
      : '5.0';

  return (
    <div className="bg-[#FAF9F6] pb-24">
      
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#E8E4DA] bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between text-xs text-[#736E65]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView('catalog')}
              className="flex items-center gap-1 hover:text-[#171614] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Catalog</span>
            </button>
            <span aria-hidden="true">/</span>
            <span>{selectedProduct.category}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#171614] font-medium truncate max-w-xs">{selectedProduct.name}</span>
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 hover:text-[#171614] transition-colors"
            title="Share object"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      {/* Main Contiguous Purchase Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* LEFT: Large Image Gallery with Zoom & Thumbnails */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Main Stage Image */}
            <div className="relative aspect-[4/3] w-full bg-[#F4F1EA] border border-[#E8E4DA] overflow-hidden group">
              <img
                src={activeImage}
                alt={selectedProduct.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.onerror = null;
                  target.src = '/src/assets/images/hero_atelier_living_1791708098217.jpg';
                }}
                className="w-full h-full object-cover object-center transition-transform duration-500"
              />
              <button
                onClick={() => setIsZoomOpen(true)}
                className="absolute bottom-4 right-4 p-2.5 bg-[#FAF9F6]/90 backdrop-blur-sm border border-[#E8E4DA] text-[#171614] hover:bg-[#171614] hover:text-white transition-colors"
                title="Enlarge photograph"
                aria-label="Enlarge photograph"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Thumbnail Strip */}
            {selectedProduct.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {selectedProduct.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 aspect-square border overflow-hidden transition-all ${
                      activeImage === img ? 'border-[#171614] ring-1 ring-[#171614]' : 'border-[#E8E4DA] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${selectedProduct.name} thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Reassuring Atelier Craftsmanship Box */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 bg-[#F4F1EA] border border-[#E8E4DA] text-xs text-[#736E65]">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#171614] block font-sans">Insured Courier</strong>
                  <span>Insured courier transit</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#171614] block font-sans">30-Day Privilege</strong>
                  <span>Complimentary return pickup</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#171614] block font-sans">2-Year Warranty</strong>
                  <span>Structural joinery guarantee</span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT: Contiguous Purchase Module */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            
            {/* Header & Meta */}
            <div className="space-y-2 border-b border-[#E8E4DA] pb-6">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-[#736E65] font-sans font-medium">
                  {selectedProduct.category} · {selectedProduct.specifications.origin}
                </span>

                {/* Rating display */}
                <div className="flex items-center gap-1.5 text-xs text-[#171614]">
                  <Star className="w-3.5 h-3.5 fill-[#B87333] text-[#B87333]" />
                  <span className="font-semibold tabular-nums">{avgRating}</span>
                  <span className="text-[#736E65]">({selectedProduct.reviews.length} reviews)</span>
                </div>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl text-[#171614] font-light leading-tight">
                {selectedProduct.name}
              </h1>

              <p className="text-xs text-[#736E65] font-mono">
                SKU: {selectedVariant.sku}
              </p>

              {/* Pricing */}
              <div className="flex items-baseline gap-3 pt-2">
                <span className="font-sans text-2xl font-bold tabular-nums text-[#171614]">
                  ${selectedVariant.price.toLocaleString()}
                </span>
                {selectedVariant.compareAtPrice && selectedVariant.compareAtPrice > selectedVariant.price && (
                  <span className="font-sans text-base tabular-nums text-[#736E65] line-through">
                    ${selectedVariant.compareAtPrice.toLocaleString()}
                  </span>
                )}
                <span className="text-xs text-[#736E65]">USD (Taxes calculated at checkout)</span>
              </div>
            </div>

            {/* Short Tagline */}
            <p className="text-sm text-[#736E65] leading-relaxed font-sans">
              {selectedProduct.shortDescription}
            </p>

            {/* Variant Selector */}
            {selectedProduct.variants.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-[#171614]">
                    Select Specification / Finish
                  </span>
                  <span className="text-[#736E65]">{selectedVariant.name}</span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {selectedProduct.variants.map(variant => (
                    <button
                      key={variant.id}
                      onClick={() => handleSelectVariant(variant)}
                      className={`p-3 text-left border flex items-center justify-between transition-all cursor-pointer ${
                        selectedVariant.id === variant.id
                          ? 'border-[#171614] bg-[#F4F1EA] text-[#171614] shadow-xs'
                          : 'border-[#E8E4DA] bg-[#FAF9F6] text-[#736E65] hover:border-[#171614]/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${variant.inStock ? 'bg-emerald-600' : 'bg-stone-300'}`} />
                        <span className="text-xs font-medium">{variant.name}</span>
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-[#171614]">
                        ${variant.price.toLocaleString()}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Inventory Status (Anti-Slop Clean Text) */}
            <div className="text-xs flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${selectedVariant.inventoryQuantity > 0 ? 'bg-emerald-600' : 'bg-rose-600'}`} />
              {selectedVariant.inventoryQuantity > 5 ? (
                <span className="text-emerald-900 font-medium">In Studio Workshop · Dispatches in 24–48 Hours</span>
              ) : selectedVariant.inventoryQuantity > 0 ? (
                <span className="text-amber-900 font-medium">Limited Studio Reserve: Only {selectedVariant.inventoryQuantity} Remaining</span>
              ) : (
                <span className="text-rose-800 font-medium">Currently Sold Out · Inquire with Concierge</span>
              )}
            </div>

            {/* Quantity Stepper & Add to Bag Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                {/* Stepper */}
                <div className="flex items-center border border-[#E8E4DA] bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="p-3 text-[#736E65] hover:text-[#171614] disabled:opacity-30 transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-xs font-semibold tabular-nums text-[#171614]">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(selectedVariant.inventoryQuantity, quantity + 1))}
                    disabled={quantity >= selectedVariant.inventoryQuantity}
                    className="p-3 text-[#736E65] hover:text-[#171614] disabled:opacity-30 transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Primary Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={selectedVariant.inventoryQuantity <= 0}
                  className="flex-1 py-3.5 px-6 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Shopping Bag</span>
                </button>

                {/* Wishlist button */}
                <button
                  onClick={() => toggleWishlist(selectedProduct.id)}
                  aria-label={wishlisted ? 'Remove from curations' : 'Save to curations'}
                  className={`p-3.5 border transition-all ${
                    wishlisted
                      ? 'border-[#B87333] bg-[#B87333]/10 text-[#B87333]'
                      : 'border-[#E8E4DA] text-[#736E65] hover:border-[#171614] hover:text-[#171614]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Direct Instant Buy Button */}
              <button
                onClick={handleBuyNow}
                disabled={selectedVariant.inventoryQuantity <= 0}
                className="w-full py-3.5 px-6 border border-[#171614] text-[#171614] text-xs font-semibold tracking-widest uppercase hover:bg-[#F4F1EA] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Instant Concierge Checkout
              </button>
            </div>

            {/* Quick Policies Accordion */}
            <div className="pt-4 border-t border-[#E8E4DA] text-xs space-y-2 text-[#736E65]">
              <div className="flex justify-between items-center py-2 border-b border-[#E8E4DA]/60">
                <span className="font-medium text-[#171614]">Complimentary Insured Courier</span>
                <button onClick={() => openPolicyModal('shipping')} className="underline hover:text-[#171614]">
                  Details
                </button>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-[#E8E4DA]/60">
                <span className="font-medium text-[#171614]">30-Day Return & Exchange Privilege</span>
                <button onClick={() => openPolicyModal('returns')} className="underline hover:text-[#171614]">
                  Terms
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* TABBED SPECIFICATIONS & REVIEWS SECTION */}
        <div className="mt-20 pt-12 border-t border-[#E8E4DA]">
          
          <div className="flex border-b border-[#E8E4DA] gap-8">
            <button
              onClick={() => setActiveTab('details')}
              className={`pb-4 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer ${
                activeTab === 'details'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Curator’s Description
            </button>
            <button
              onClick={() => setActiveTab('specs')}
              className={`pb-4 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer ${
                activeTab === 'specs'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Material & Specifications
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-4 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer ${
                activeTab === 'reviews'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Verified Reviews ({selectedProduct.reviews.length})
            </button>
          </div>

          {/* TAB 1: FULL DESCRIPTION */}
          {activeTab === 'details' && (
            <div className="py-8 max-w-3xl space-y-4 text-sm text-[#736E65] leading-relaxed font-sans animate-in fade-in">
              <p className="text-base text-[#171614] font-serif leading-relaxed">
                {selectedProduct.fullDescription}
              </p>
              <p>
                Each creation represents an unhurried collaboration between raw material character and artisan discipline. Because our materials are completely natural, subtle tonal variations in stone veins, wood grain, or ceramic glaze are hallmarks of genuine authenticity rather than flaws.
              </p>
            </div>
          )}

          {/* TAB 2: SPECIFICATIONS */}
          {activeTab === 'specs' && (
            <div className="py-8 max-w-3xl animate-in fade-in">
              <div className="divide-y divide-[#E8E4DA] text-xs font-sans">
                {selectedProduct.specifications.dimensions && (
                  <div className="py-3.5 grid grid-cols-3">
                    <span className="font-semibold text-[#171614]">Dimensions</span>
                    <span className="col-span-2 text-[#736E65]">{selectedProduct.specifications.dimensions}</span>
                  </div>
                )}
                {selectedProduct.specifications.materials && (
                  <div className="py-3.5 grid grid-cols-3">
                    <span className="font-semibold text-[#171614]">Materials</span>
                    <span className="col-span-2 text-[#736E65]">{selectedProduct.specifications.materials}</span>
                  </div>
                )}
                {selectedProduct.specifications.origin && (
                  <div className="py-3.5 grid grid-cols-3">
                    <span className="font-semibold text-[#171614]">Studio Provenance</span>
                    <span className="col-span-2 text-[#736E65]">{selectedProduct.specifications.origin}</span>
                  </div>
                )}
                {selectedProduct.specifications.weight && (
                  <div className="py-3.5 grid grid-cols-3">
                    <span className="font-semibold text-[#171614]">Weight</span>
                    <span className="col-span-2 text-[#736E65]">{selectedProduct.specifications.weight}</span>
                  </div>
                )}
                {selectedProduct.specifications.care && (
                  <div className="py-3.5 grid grid-cols-3">
                    <span className="font-semibold text-[#171614]">Conservation & Care</span>
                    <span className="col-span-2 text-[#736E65] leading-relaxed">{selectedProduct.specifications.care}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: VERIFIED REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-12 animate-in fade-in">
              {/* Existing Reviews */}
              <div className="lg:col-span-7 space-y-6">
                {selectedProduct.reviews.map(rev => (
                  <div key={rev.id} className="p-6 bg-[#F4F1EA] border border-[#E8E4DA] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-base text-[#171614] font-medium">{rev.userName}</span>
                        <span className="text-[11px] text-[#736E65]">({rev.userLocation})</span>
                        {rev.verifiedPurchase && (
                          <span className="text-[10px] text-emerald-800 font-sans flex items-center gap-0.5">
                            <Check className="w-3 h-3" />
                            <span>Verified Owner</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#736E65] font-mono">{rev.date}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-[#B87333] text-[#B87333]' : 'text-stone-300'
                          }`}
                        />
                      ))}
                    </div>

                    <h4 className="font-sans text-xs font-semibold text-[#171614]">{rev.title}</h4>
                    <p className="text-xs text-[#736E65] leading-relaxed font-sans">{rev.comment}</p>
                  </div>
                ))}
              </div>

              {/* Leave a review form */}
              <div className="lg:col-span-5 p-6 bg-[#FAF9F6] border border-[#E8E4DA] space-y-4">
                <div>
                  <h4 className="font-serif text-xl text-[#171614]">Collector Assessment</h4>
                  <p className="text-xs text-[#736E65] mt-1">
                    Share your experience regarding texture, craftsmanship, and daily living.
                  </p>
                </div>

                <form onSubmit={handleAddReview} className="space-y-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newReviewAuthor}
                      onChange={e => setNewReviewAuthor(e.target.value)}
                      placeholder="e.g. Eleanor Vance"
                      className="w-full bg-white border border-[#E8E4DA] px-3 py-2 text-xs focus:outline-none focus:border-[#171614]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                      Location / City
                    </label>
                    <input
                      type="text"
                      value={newReviewCity}
                      onChange={e => setNewReviewCity(e.target.value)}
                      placeholder="e.g. Geneva, Switzerland"
                      className="w-full bg-white border border-[#E8E4DA] px-3 py-2 text-xs focus:outline-none focus:border-[#171614]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                      Rating
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReviewRating(star)}
                          className="p-1 text-[#B87333] hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= newReviewRating ? 'fill-[#B87333]' : 'stroke-[#B87333] fill-transparent'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-semibold text-[#171614] ml-2">{newReviewRating} / 5</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                      Review Title
                    </label>
                    <input
                      type="text"
                      required
                      value={newReviewTitle}
                      onChange={e => setNewReviewTitle(e.target.value)}
                      placeholder="e.g. Exceptional tactile presence"
                      className="w-full bg-white border border-[#E8E4DA] px-3 py-2 text-xs focus:outline-none focus:border-[#171614]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                      Your Assessment
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={newReviewText}
                      onChange={e => setNewReviewText(e.target.value)}
                      placeholder="Describe the materials, weight, and delivery experience..."
                      className="w-full bg-white border border-[#E8E4DA] px-3 py-2 text-xs focus:outline-none focus:border-[#171614]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full py-3 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-colors cursor-pointer"
                  >
                    Submit Verified Review
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>

        {/* RELATED PIECES */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 pt-16 border-t border-[#E8E4DA]">
            <div className="mb-8">
              <span className="text-xs uppercase tracking-widest text-[#736E65] font-sans font-medium block">
                Harmonious Pairings
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#171614] mt-1">
                Complementary Curations
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedProducts.map(rel => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* FULLSCREEN IMAGE ZOOM MODAL */}
      {isZoomOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            onClick={() => setIsZoomOpen(false)}
            className="absolute top-6 right-6 text-white/80 hover:text-white p-2"
            aria-label="Close zoom"
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={activeImage}
            alt={selectedProduct.name}
            className="max-h-[90vh] max-w-[90vw] object-contain shadow-2xl"
          />
        </div>
      )}

    </div>
  );
};
