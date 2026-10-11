import React, { useState } from 'react';
import { Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { Heart, Plus, Eye, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { openProductDetail, addToCart, toggleWishlist, isInWishlist } = useStore();
  const [isHovered, setIsHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const primaryVariant = product.variants[0] || {
    id: 'default',
    name: 'Standard',
    sku: product.sku,
    price: product.price,
    inventoryQuantity: product.inventoryQuantity,
    inStock: product.inventoryQuantity > 0
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (primaryVariant.inventoryQuantity <= 0) return;
    addToCart(product, primaryVariant, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div
      onClick={() => openProductDetail(product)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group flex flex-col bg-[#FAF9F6] border border-[#E8E4DA] hover:border-[#D0C9BA] transition-all duration-300 cursor-pointer overflow-hidden hover:-translate-y-1 hover:shadow-md animate-fade-in"
    >
      {/* Product Image Slot (65%-75% height) */}
      <div className="relative aspect-[4/3] w-full bg-[#F4F1EA] overflow-hidden flex items-center justify-center">
        <img
          src={product.images[0]}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            target.onerror = null;
            target.src = '/src/assets/images/hero_atelier_living_1791708098217.jpg';
          }}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Quiet Editorial Tag (NO PILL BADGE) */}
        {product.isNew && (
          <div className="absolute top-3 left-3 bg-[#171614] text-[#FAF9F6] text-[10px] tracking-widest uppercase px-2 py-1 font-sans font-medium">
            New Edition
          </div>
        )}
        {!product.isNew && product.bestSeller && (
          <div className="absolute top-3 left-3 bg-[#FAF9F6]/90 backdrop-blur-sm text-[#171614] text-[10px] tracking-widest uppercase px-2 py-1 font-sans font-medium border border-[#E8E4DA]">
            Best Seller
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 p-2 bg-[#FAF9F6]/90 backdrop-blur-sm border border-[#E8E4DA] transition-all duration-200 hover:scale-110 ${
            wishlisted ? 'text-[#B87333]' : 'text-[#736E65] hover:text-[#171614]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Hover Quick Action Overlay */}
        <div
          className={`absolute bottom-3 left-3 right-3 flex items-center gap-2 transition-all duration-300 ${
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          <button
            onClick={handleQuickAdd}
            disabled={primaryVariant.inventoryQuantity <= 0}
            className="flex-1 py-2 px-3 bg-[#171614] text-[#FAF9F6] text-xs font-medium tracking-wider uppercase hover:bg-[#2E2B27] transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Added to Bag</span>
              </>
            ) : primaryVariant.inventoryQuantity <= 0 ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Quick Add</span>
              </>
            )}
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              openProductDetail(product);
            }}
            className="p-2 bg-[#FAF9F6] text-[#171614] border border-[#E8E4DA] hover:bg-[#F4F1EA] transition-colors"
            title="Inspect Specifications"
            aria-label="Inspect specifications"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Category & Origin */}
          <div className="flex items-center gap-1.5 text-[11px] text-[#736E65] uppercase tracking-wider font-sans">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.specifications.origin?.split(',')[1]?.trim() || 'Atelier'}</span>
          </div>

          {/* Name */}
          <h3 className="font-serif text-lg text-[#171614] group-hover:text-[#B87333] transition-colors mt-0.5 line-clamp-1">
            {product.name}
          </h3>

          {/* Short tagline */}
          <p className="text-xs text-[#736E65] line-clamp-1 mt-0.5 font-sans leading-relaxed">
            {product.tagline}
          </p>
        </div>

        {/* Pricing & Stock status */}
        <div className="pt-2 border-t border-[#E8E4DA]/70 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-sans text-sm font-semibold tabular-nums text-[#171614]">
              ${product.price.toLocaleString()}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="font-sans text-xs tabular-nums text-[#736E65] line-through">
                ${product.compareAtPrice.toLocaleString()}
              </span>
            )}
          </div>

          <span className="text-[11px] text-[#736E65] font-sans">
            {product.variants.length > 1 ? `${product.variants.length} finishes` : `${product.inventoryQuantity} in studio`}
          </span>
        </div>
      </div>
    </div>
  );
};
