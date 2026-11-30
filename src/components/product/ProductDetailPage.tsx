import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Product, ProductVariant, ProductReview } from '../../types';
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
  Minus,
  ThumbsUp,
  MessageSquare,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  Copy,
  ExternalLink,
  Camera,
  CheckCircle2,
  Award,
  Sparkles,
  Search,
  Flag,
  Mail,
  Link2
} from 'lucide-react';

interface CustomerQA {
  id: string;
  question: string;
  answer: string;
  author: string;
  date: string;
  votes: number;
}

const DEFAULT_QAS: CustomerQA[] = [
  {
    id: 'qa-1',
    question: "L'assemblage est-il nécessaire ou la pièce est-elle livrée montée ?",
    answer: "Toutes nos pièces sont livrées intégralement assemblées et inspectées en atelier. Nos transporteurs spécialisés 'gants blancs' déballent et installent la pièce directement dans la pièce de votre choix.",
    author: "Concierge AURELIA Atelier",
    date: "Il y a 2 semaines",
    votes: 28
  },
  {
    id: 'qa-2',
    question: "Comment entretenir la patine naturelle et les finitions au fil des années ?",
    answer: "Un simple dépoussiérage au chiffon microfibre sec suffit au quotidien. Pour les bois massifs et cuirs tannés au végétal, nous incluons notre baume protecteur à la cire d’abeille bio à appliquer 1 à 2 fois par an.",
    author: "Maître Artisan Ébéniste",
    date: "Il y a 1 mois",
    votes: 19
  },
  {
    id: 'qa-3',
    question: "La pièce est-elle accompagnée d'un certificat d'authenticité ?",
    answer: "Oui, chaque création comporte un numéro de série d'atelier estampillé et s'accompagne d'un certificat d'authenticité scellé à la cire, signé par le chef d'atelier.",
    author: "Service Patrimoine & Certifications",
    date: "Il y a 2 mois",
    votes: 35
  }
];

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
    openPolicyModal,
    copyProductLink,
    openProductDetail,
    openCatalog
  } = useStore();

  if (!selectedProduct) {
    return (
      <div className="py-24 text-center">
        <p className="text-sm text-[#736E65]">Aucune marchandise sélectionnée.</p>
        <button
          onClick={() => setCurrentView('catalog')}
          className="mt-4 px-6 py-2 bg-[#171614] text-[#FAF9F6] text-xs uppercase tracking-wider"
        >
          Retour au Catalogue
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
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'specs' | 'reviews' | 'qna'>('details');

  // Reviews Filtering & Sorting
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'helpful' | 'recent' | 'highest' | 'lowest'>('helpful');
  const [votedHelpful, setVotedHelpful] = useState<Record<string, boolean>>({});

  // Review Form state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewText, setNewReviewText] = useState('');
  const [attachedPhotoSim, setAttachedPhotoSim] = useState<string | null>(null);

  // Q&A state
  const [qaSearch, setQaSearch] = useState('');
  const [qaList, setQaList] = useState<CustomerQA[]>(DEFAULT_QAS);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [isAskingQuestion, setIsAskingQuestion] = useState(false);

  const wishlisted = isInWishlist(selectedProduct.id);

  // Navigation between merchandise
  const currentIndex = products.findIndex(p => p.id === selectedProduct.id);
  const prevProduct = currentIndex > 0 ? products[currentIndex - 1] : products[products.length - 1];
  const nextProduct = currentIndex < products.length - 1 ? products[currentIndex + 1] : products[0];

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
    setCopiedLink(false);
    setIsShareOpen(true);
  };

  const handleCopyShareLink = () => {
    copyProductLink(selectedProduct);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: selectedProduct.name,
          text: `${selectedProduct.name} — $${selectedVariant.price.toFixed(2)}`,
          url: directProductUrl
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      handleCopyShareLink();
    }
  };

  const handleVoteHelpful = (reviewId: string) => {
    if (votedHelpful[reviewId]) {
      showToast('Avis déjà évalué', 'Vous avez déjà marqué cet avis comme utile.', 'info');
      return;
    }

    setVotedHelpful(prev => ({ ...prev, [reviewId]: true }));
    const updatedReviews = selectedProduct.reviews.map(r => {
      if (r.id === reviewId) {
        return {
          ...r,
          helpfulCount: (r.helpfulCount || 10) + 1
        };
      }
      return r;
    });

    updateProduct({
      ...selectedProduct,
      reviews: updatedReviews
    });
    showToast('Merci !', 'Votre vote a bien été pris en compte.', 'success');
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewText.trim()) return;

    const newRev: ProductReview = {
      id: 'rev-' + Date.now(),
      userName: newReviewAuthor.trim(),
      userLocation: newReviewCity.trim() || 'Client Vérifié',
      rating: newReviewRating,
      date: new Date().toISOString().split('T')[0],
      title: newReviewTitle.trim() || 'Une pièce remarquable',
      comment: newReviewText.trim(),
      verifiedPurchase: true,
      helpfulCount: 1,
      variantPurchased: selectedVariant.name,
      photos: attachedPhotoSim ? [attachedPhotoSim] : undefined
    };

    const updated = {
      ...selectedProduct,
      reviews: [newRev, ...selectedProduct.reviews]
    };
    updateProduct(updated);
    setIsReviewModalOpen(false);
    setNewReviewAuthor('');
    setNewReviewCity('');
    setNewReviewTitle('');
    setNewReviewText('');
    setAttachedPhotoSim(null);
    showToast('Avis publié !', 'Votre évaluation vérifiée a été ajoutée avec succès.', 'success');
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;

    const newQa: CustomerQA = {
      id: 'qa-' + Date.now(),
      question: newQuestionText.trim(),
      answer: "Merci pour votre question ! Notre concierge d'atelier prépare une réponse sous 24 heures.",
      author: 'Service Concierge AURELIA',
      date: 'À l’instant',
      votes: 1
    };

    setQaList([newQa, ...qaList]);
    setNewQuestionText('');
    setIsAskingQuestion(false);
    showToast('Question envoyée', 'Votre question a été transmise à notre atelier.', 'success');
  };

  // Related products in same category
  const relatedProducts = products
    .filter(p => p.id !== selectedProduct.id && p.category === selectedProduct.category)
    .slice(0, 3);

  // Ratings calculation & histogram like Amazon / Walmart
  const reviews = selectedProduct.reviews;
  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
    : '5.0';

  const ratingCounts = {
    5: reviews.filter(r => r.rating === 5).length,
    4: reviews.filter(r => r.rating === 4).length,
    3: reviews.filter(r => r.rating === 3).length,
    2: reviews.filter(r => r.rating === 2).length,
    1: reviews.filter(r => r.rating === 1).length
  };

  // Filter & Sort reviews
  let filteredReviews = [...reviews];
  if (ratingFilter !== null) {
    filteredReviews = filteredReviews.filter(r => r.rating === ratingFilter);
  }
  if (verifiedOnly) {
    filteredReviews = filteredReviews.filter(r => r.verifiedPurchase);
  }

  filteredReviews.sort((a, b) => {
    if (sortBy === 'helpful') {
      return (b.helpfulCount || 0) - (a.helpfulCount || 0);
    }
    if (sortBy === 'recent') {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    if (sortBy === 'highest') {
      return b.rating - a.rating;
    }
    if (sortBy === 'lowest') {
      return a.rating - b.rating;
    }
    return 0;
  });

  const filteredQAs = qaList.filter(
    q => q.question.toLowerCase().includes(qaSearch.toLowerCase()) ||
         q.answer.toLowerCase().includes(qaSearch.toLowerCase())
  );

  const directProductUrl = `${window.location.origin}/product/${encodeURIComponent(selectedProduct.slug || selectedProduct.id)}`;

  return (
    <div className="bg-[#FAF9F6] pb-24">
      
      {/* Top Header / Breadcrumb Bar with Direct Product Link */}
      <div className="border-b border-[#E8E4DA] bg-white sticky top-16 z-20 shadow-xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#736E65]">
          
          {/* Breadcrumb Links */}
          <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setCurrentView('home')}
              className="hover:text-[#171614] transition-colors cursor-pointer"
            >
              Accueil
            </button>
            <span className="text-stone-300">/</span>
            <button
              onClick={() => setCurrentView('catalog')}
              className="hover:text-[#171614] transition-colors cursor-pointer"
            >
              Catalogue
            </button>
            <span className="text-stone-300">/</span>
            <button
              onClick={() => openCatalog(selectedProduct.category)}
              className="text-[#736E65] hover:text-[#171614] transition-colors cursor-pointer"
            >
              {selectedProduct.category}
            </button>
            <span className="text-stone-300">/</span>
            <span className="text-[#171614] font-semibold truncate max-w-[200px] sm:max-w-xs">
              {selectedProduct.name}
            </span>
          </nav>

          {/* Share Button (Amazon/Walmart style) & Merchandise Prev/Next Switcher */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#F4F1EA] text-[#171614] rounded text-[11px] font-semibold transition-colors cursor-pointer border border-[#E8E4DA] shadow-2xs"
              title="Partager cet article"
            >
              <Share2 className="w-3.5 h-3.5 text-[#171614]" />
              <span>Partager</span>
            </button>

            {/* Prev / Next Merchandise switchers */}
            <div className="flex items-center border border-[#E8E4DA] rounded overflow-hidden">
              <button
                onClick={() => openProductDetail(prevProduct)}
                className="p-1.5 hover:bg-[#F4F1EA] text-[#736E65] hover:text-[#171614] transition-colors border-r border-[#E8E4DA]"
                title={`Marchandise précédente : ${prevProduct.name}`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => openProductDetail(nextProduct)}
                className="p-1.5 hover:bg-[#F4F1EA] text-[#736E65] hover:text-[#171614] transition-colors"
                title={`Marchandise suivante : ${nextProduct.name}`}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Main Contiguous Purchase Container */}
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* LEFT: Large Multi-Photo Gallery with Thumbnails & Zoom */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Main Stage Image */}
            <div className="relative aspect-[4/3] w-full bg-[#F4F1EA] border border-[#E8E4DA] overflow-hidden group shadow-sm rounded-sm">
              <img
                src={activeImage}
                alt={selectedProduct.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.onerror = null;
                  target.src = '/src/assets/images/hero_atelier_living_1791708098217.jpg';
                }}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Badges on main image */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 pointer-events-none">
                <span className="px-2.5 py-1 bg-[#171614]/80 backdrop-blur-md text-white text-[10px] uppercase tracking-widest font-medium rounded-xs">
                  {selectedProduct.category}
                </span>
                {selectedProduct.bestSeller && (
                  <span className="px-2.5 py-1 bg-[#B87333] text-white text-[10px] uppercase tracking-widest font-medium rounded-xs shadow-xs">
                    Curation Primée
                  </span>
                )}
              </div>

              {/* Amazon-style top-right floating Share icon button on image stage */}
              <button
                onClick={handleShare}
                className="absolute top-4 right-4 w-10 h-10 bg-white/95 backdrop-blur-md border border-[#E8E4DA] text-[#171614] hover:bg-[#171614] hover:text-white transition-all shadow-sm rounded-full flex items-center justify-center cursor-pointer"
                title="Partager ce produit"
                aria-label="Partager ce produit"
              >
                <Share2 className="w-4 h-4" />
              </button>

              {/* Fullscreen Zoom trigger */}
              <button
                onClick={() => setIsZoomOpen(true)}
                className="absolute bottom-4 right-4 p-2.5 bg-white/90 backdrop-blur-md border border-[#E8E4DA] text-[#171614] hover:bg-[#171614] hover:text-white transition-all shadow-sm rounded cursor-pointer"
                title="Agrandir en haute résolution"
                aria-label="Agrandir en haute résolution"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Multiple Photos Thumbnails Carousel Strip */}
            {selectedProduct.images.length > 1 && (
              <div>
                <div className="flex items-center justify-between text-[11px] text-[#736E65] mb-2 px-1">
                  <span>Vues disponibles ({selectedProduct.images.length} photographies d'atelier)</span>
                  <span className="text-[10px] text-[#B87333]">Cliquez pour changer d’angle</span>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {selectedProduct.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`w-20 sm:w-24 aspect-square border overflow-hidden rounded-xs transition-all cursor-pointer relative shrink-0 ${
                        activeImage === img
                          ? 'border-[#171614] ring-2 ring-[#171614] scale-98 shadow-sm'
                          : 'border-[#E8E4DA] opacity-75 hover:opacity-100 hover:border-[#171614]/50'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${selectedProduct.name} - Vue ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 px-1 bg-black/60 text-white text-[9px] font-mono rounded">
                        #{idx + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Reassuring Atelier Craftsmanship Box */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 bg-[#F4F1EA] border border-[#E8E4DA] text-xs text-[#736E65] rounded-sm">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#171614] block font-sans">Livraison Gants Blancs</strong>
                  <span>Assurance tous risques et installation</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#171614] block font-sans">Privilège 30 Jours</strong>
                  <span>Retour et échange sans condition</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#171614] block font-sans">Garantie 10 Ans</strong>
                  <span>Certificat numéroté d'authenticité</span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT: Product Details & Purchase Actions */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Header info */}
            <div>
              <div className="flex items-center justify-between text-xs text-[#736E65] mb-1.5">
                <span className="font-mono uppercase tracking-wider">{selectedProduct.sku}</span>
                <span className="text-emerald-800 flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>En stock atelier ({selectedProduct.inventoryQuantity} dispo)</span>
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl text-[#171614] font-normal leading-tight">
                {selectedProduct.name}
              </h1>

              <p className="text-sm text-[#736E65] font-serif italic mt-1.5">
                {selectedProduct.tagline}
              </p>

              {/* Rating header with Amazon/Walmart style direct jump to reviews */}
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-[#E8E4DA]">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(Number(avgRating))
                          ? 'fill-[#B87333] text-[#B87333]'
                          : 'text-stone-300'
                      }`}
                    />
                  ))}
                  <span className="text-xs font-bold text-[#171614] ml-1.5">{avgRating} / 5</span>
                </div>
                <span className="text-stone-300">|</span>
                <button
                  onClick={() => {
                    setActiveTab('reviews');
                    const target = document.getElementById('product-tabs-section');
                    target?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs text-[#B87333] hover:underline cursor-pointer"
                >
                  {totalReviews} avis clients vérifiés
                </button>
                <span className="text-stone-300">|</span>
                <button
                  onClick={() => {
                    setActiveTab('qna');
                    const target = document.getElementById('product-tabs-section');
                    target?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs text-[#736E65] hover:underline cursor-pointer"
                >
                  3 questions répondues
                </button>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="p-4 bg-[#F4F1EA] border border-[#E8E4DA] rounded-sm space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl text-[#171614] font-semibold">
                  ${selectedVariant.price.toFixed(2)}
                </span>
                {selectedProduct.compareAtPrice && selectedProduct.compareAtPrice > selectedVariant.price && (
                  <span className="text-sm text-[#736E65] line-through font-mono">
                    ${selectedProduct.compareAtPrice.toFixed(2)}
                  </span>
                )}
                <span className="text-xs text-emerald-800 font-medium ml-auto">
                  TVA incluse • Livraison offerte
                </span>
              </div>
              <p className="text-[11px] text-[#736E65]">
                Paiement sécurisé tokenisé PCI-DSS • Échelonnement sans frais disponible
              </p>
            </div>

            {/* Variant Selector */}
            {selectedProduct.variants.length > 1 && (
              <div className="space-y-2">
                <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold">
                  Finition / Déclinaison Sélectionnée : <span className="font-normal text-[#736E65]">{selectedVariant.name}</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedProduct.variants.map(v => (
                    <button
                      key={v.id}
                      onClick={() => handleSelectVariant(v)}
                      className={`p-3 text-left border rounded-xs transition-all cursor-pointer ${
                        selectedVariant.id === v.id
                          ? 'border-[#171614] bg-white ring-1 ring-[#171614]'
                          : 'border-[#E8E4DA] bg-[#FAF9F6] hover:border-[#171614]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium text-[#171614]">
                        <span>{v.name}</span>
                        <span>${v.price.toFixed(2)}</span>
                      </div>
                      <span className="text-[10px] text-[#736E65] block mt-0.5">
                        {v.inventoryQuantity > 0 ? `${v.inventoryQuantity} pièces en réserve` : 'Épuisé'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity and Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                {/* Quantity selector */}
                <div className="flex items-center border border-[#E8E4DA] bg-white rounded-xs">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="p-3 text-[#736E65] hover:text-[#171614] disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="Diminuer la quantité"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-xs font-semibold tabular-nums text-[#171614]">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(selectedVariant.inventoryQuantity, quantity + 1))}
                    disabled={quantity >= selectedVariant.inventoryQuantity}
                    className="p-3 text-[#736E65] hover:text-[#171614] disabled:opacity-30 transition-colors cursor-pointer"
                    aria-label="Augmenter la quantité"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Primary Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={selectedVariant.inventoryQuantity <= 0}
                  className="flex-1 py-3.5 px-6 bg-[#171614] text-[#FAF9F6] text-xs font-semibold tracking-widest uppercase hover:bg-[#2E2B27] transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer rounded-xs"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Ajouter au Panier</span>
                </button>

                {/* Wishlist button */}
                <button
                  onClick={() => toggleWishlist(selectedProduct.id)}
                  aria-label={wishlisted ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                  className={`p-3.5 border rounded-xs transition-all cursor-pointer ${
                    wishlisted
                      ? 'border-[#B87333] bg-[#B87333]/10 text-[#B87333]'
                      : 'border-[#E8E4DA] bg-white text-[#736E65] hover:border-[#171614] hover:text-[#171614]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>

                {/* Amazon/Walmart Style Share Trigger */}
                <button
                  onClick={handleShare}
                  aria-label="Partager ce produit"
                  title="Partager"
                  className="p-3.5 border border-[#E8E4DA] bg-white text-[#171614] hover:border-[#171614] hover:bg-[#F4F1EA] rounded-xs transition-all cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {/* Instant Buy Button */}
              <button
                onClick={handleBuyNow}
                disabled={selectedVariant.inventoryQuantity <= 0}
                className="w-full py-3.5 px-6 border border-[#171614] bg-white text-[#171614] text-xs font-semibold tracking-widest uppercase hover:bg-[#F4F1EA] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer rounded-xs"
              >
                Commander Immédiatement (Paiement Sécurisé)
              </button>
            </div>

          </div>

        </div>

        {/* TABBED SPECIFICATIONS, AMAZON/WALMART REVIEWS & Q&A SECTION */}
        <div id="product-tabs-section" className="mt-20 pt-10 border-t border-[#E8E4DA]">
          
          {/* Tabs bar */}
          <div className="flex border-b border-[#E8E4DA] gap-6 sm:gap-10 overflow-x-auto pb-px">
            <button
              onClick={() => setActiveTab('details')}
              className={`pb-4 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer shrink-0 ${
                activeTab === 'details'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Description Complète
            </button>
            <button
              onClick={() => setActiveTab('specs')}
              className={`pb-4 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer shrink-0 ${
                activeTab === 'specs'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Fiche Technique & Matériaux
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-4 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer shrink-0 ${
                activeTab === 'reviews'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Avis Clients Vérifiés ({totalReviews})
            </button>
            <button
              onClick={() => setActiveTab('qna')}
              className={`pb-4 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer shrink-0 ${
                activeTab === 'qna'
                  ? 'border-b-2 border-[#171614] text-[#171614]'
                  : 'text-[#736E65] hover:text-[#171614]'
              }`}
            >
              Questions & Réponses ({qaList.length})
            </button>
          </div>

          {/* TAB 1: FULL DESCRIPTION (Amazon style with Key Bullet Highlights) */}
          {activeTab === 'details' && (
            <div className="py-8 max-w-4xl space-y-8 text-sm text-[#736E65] leading-relaxed font-sans animate-fade-in">
              
              {/* Amazon style 'About this item' Highlights */}
              <div className="p-6 bg-white border border-[#E8E4DA] rounded space-y-4">
                <h3 className="font-serif text-xl text-[#171614] font-medium">
                  Points Clés & Exigences de Manufacture
                </h3>
                <ul className="space-y-3 text-xs sm:text-sm text-[#171614]">
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                    <span><strong>Matières Premières Nobles :</strong> Bois massifs séchés naturellement, pierres taillées en bloc monolithique, céramiques cuites grand feu ou cuirs pleine fleur d’origine éco-responsable.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                    <span><strong>Assemblage Traditionnel :</strong> Aucun composant plastique. Raccords à tenons et mortaises chevillés à la main et patines organiques sans solvants chimiques ni COV.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                    <span><strong>Pièce Unique & Numérotée :</strong> Chaque exemplaire présente un veinage, une texture ou une nuance chromatique propre, scellée par l'estampille de l'atelier créateur.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Check className="w-4 h-4 text-[#B87333] shrink-0 mt-0.5" />
                    <span><strong>Livraison Sécurisée Haute Protection :</strong> Transporteur dédié spécialisé en mobilier d'art avec prise de rendez-vous sur créneau précis de 2 heures.</span>
                  </li>
                </ul>
              </div>

              {/* Detailed Narrative */}
              <div className="space-y-4">
                <h4 className="font-serif text-lg text-[#171614]">L’Histoire de l’Objet</h4>
                <p className="text-base text-[#171614] font-serif leading-relaxed">
                  {selectedProduct.fullDescription}
                </p>
                <p>
                  Chaque création de notre collection représente une rencontre harmonieuse entre le caractère brut des éléments géologiques ou botaniques et la rigueur du geste artisanal. Parce que nous travaillons des matières vivantes, les nuances subtiles dans la texture du grain, la densité de l'émail ou les veines minérales attestent d'une authenticité absolue et d'une patine qui s'embellira avec les décennies.
                </p>
              </div>

            </div>
          )}

          {/* TAB 2: SPECIFICATIONS (Amazon/Walmart Comparison Table) */}
          {activeTab === 'specs' && (
            <div className="py-8 max-w-4xl animate-fade-in space-y-6">
              <div className="bg-white border border-[#E8E4DA] rounded overflow-hidden">
                <div className="p-4 bg-[#F4F1EA] border-b border-[#E8E4DA]">
                  <h4 className="font-serif text-lg text-[#171614]">Tableau des Spécifications Techniques</h4>
                  <p className="text-xs text-[#736E65]">Données de fabrication certifiées par le bureau de contrôle d’Atelier.</p>
                </div>
                <div className="divide-y divide-[#E8E4DA] text-xs font-sans">
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <span className="font-semibold text-[#171614]">Référence SKU</span>
                    <span className="sm:col-span-2 font-mono text-[#736E65]">{selectedProduct.sku}</span>
                  </div>
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <span className="font-semibold text-[#171614]">Catégorie</span>
                    <span className="sm:col-span-2 text-[#736E65]">{selectedProduct.category}</span>
                  </div>
                  {selectedProduct.specifications.dimensions && (
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <span className="font-semibold text-[#171614]">Dimensions Précises</span>
                      <span className="sm:col-span-2 text-[#736E65] font-mono">{selectedProduct.specifications.dimensions}</span>
                    </div>
                  )}
                  {selectedProduct.specifications.materials && (
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <span className="font-semibold text-[#171614]">Composition & Matériaux</span>
                      <span className="sm:col-span-2 text-[#736E65]">{selectedProduct.specifications.materials}</span>
                    </div>
                  )}
                  {selectedProduct.specifications.origin && (
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <span className="font-semibold text-[#171614]">Provenance & Atelier</span>
                      <span className="sm:col-span-2 text-[#736E65]">{selectedProduct.specifications.origin}</span>
                    </div>
                  )}
                  {selectedProduct.specifications.weight && (
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <span className="font-semibold text-[#171614]">Poids Net</span>
                      <span className="sm:col-span-2 text-[#736E65]">{selectedProduct.specifications.weight}</span>
                    </div>
                  )}
                  {selectedProduct.specifications.care && (
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <span className="font-semibold text-[#171614]">Conseils d'Entretien</span>
                      <span className="sm:col-span-2 text-[#736E65] leading-relaxed">{selectedProduct.specifications.care}</span>
                    </div>
                  )}
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <span className="font-semibold text-[#171614]">Garantie & Certificat</span>
                    <span className="sm:col-span-2 text-[#736E65]">Garantie fabricant 10 ans • Certificat d'authenticité infalsifiable inclus</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VERIFIED REVIEWS (Amazon & Walmart style histogram, filters, badges, helpful votes) */}
          {activeTab === 'reviews' && (
            <div className="py-8 space-y-10 animate-fade-in">
              
              {/* Amazon / Walmart Rating Breakdown Histogram */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 bg-white border border-[#E8E4DA] rounded-sm">
                
                {/* Overall Score */}
                <div className="lg:col-span-4 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[#E8E4DA] pb-6 lg:pb-0 lg:pr-8">
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-5xl font-bold text-[#171614]">{avgRating}</span>
                    <span className="text-sm text-[#736E65]">sur 5</span>
                  </div>
                  <div className="flex items-center gap-1 my-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.round(Number(avgRating))
                            ? 'fill-[#B87333] text-[#B87333]'
                            : 'text-stone-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#736E65]">
                    Basé sur <strong>{totalReviews} avis de clients vérifiés</strong>
                  </p>
                  <p className="text-xs text-emerald-800 font-medium mt-1">
                    ✓ 98% des acheteurs recommandent cette pièce
                  </p>

                  <button
                    onClick={() => setIsReviewModalOpen(true)}
                    className="mt-6 w-full py-3 bg-[#171614] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#2E2B27] transition-colors rounded-xs cursor-pointer"
                  >
                    Rédiger un avis client
                  </button>
                </div>

                {/* Rating Distribution Histogram (Clickable like Amazon) */}
                <div className="lg:col-span-5 space-y-2.5">
                  <span className="text-xs uppercase tracking-wider font-semibold text-[#171614] block mb-2">
                    Répartition des notes
                  </span>
                  {[5, 4, 3, 2, 1].map(stars => {
                    const count = ratingCounts[stars as keyof typeof ratingCounts] || 0;
                    const percent = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;

                    return (
                      <button
                        key={stars}
                        onClick={() => setRatingFilter(ratingFilter === stars ? null : stars)}
                        className={`w-full flex items-center gap-3 text-xs transition-colors p-1 rounded hover:bg-[#FAF9F6] cursor-pointer ${
                          ratingFilter === stars ? 'bg-amber-50 font-bold' : ''
                        }`}
                      >
                        <span className="w-16 text-left shrink-0 font-medium text-[#171614]">
                          {stars} étoiles
                        </span>
                        <div className="flex-1 h-3.5 bg-stone-100 border border-stone-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#B87333] transition-all duration-500 rounded-full"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-[#736E65] tabular-nums shrink-0">
                          {percent}%
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Feature breakdown (Walmart / Amazon style) */}
                <div className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-[#E8E4DA] pt-6 lg:pt-0 lg:pl-6 space-y-3 text-xs">
                  <span className="text-xs uppercase tracking-wider font-semibold text-[#171614] block">
                    Évaluation par critère
                  </span>
                  <div className="flex justify-between items-center py-1 border-b border-stone-100">
                    <span className="text-[#736E65]">Qualité des matériaux</span>
                    <span className="font-semibold text-[#171614]">5.0 ★</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-stone-100">
                    <span className="text-[#736E65]">Finition & assemblage</span>
                    <span className="font-semibold text-[#171614]">4.9 ★</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-stone-100">
                    <span className="text-[#736E65]">Fidélité aux photos</span>
                    <span className="font-semibold text-[#171614]">4.9 ★</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-[#736E65]">Emballage & livraison</span>
                    <span className="font-semibold text-[#171614]">5.0 ★</span>
                  </div>
                </div>

              </div>

              {/* Filter & Sort Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white border border-[#E8E4DA] rounded-sm text-xs">
                
                {/* Active filter pills */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[#736E65] font-medium">Filtrer par :</span>
                  <button
                    onClick={() => setRatingFilter(null)}
                    className={`px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                      ratingFilter === null
                        ? 'border-[#171614] bg-[#171614] text-white'
                        : 'border-[#E8E4DA] text-[#736E65] hover:border-[#171614]'
                    }`}
                  >
                    Toutes les notes ({totalReviews})
                  </button>
                  {[5, 4, 3].map(st => (
                    <button
                      key={st}
                      onClick={() => setRatingFilter(st)}
                      className={`px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                        ratingFilter === st
                          ? 'border-[#171614] bg-[#171614] text-white'
                          : 'border-[#E8E4DA] text-[#736E65] hover:border-[#171614]'
                      }`}
                    >
                      {st} étoiles ({ratingCounts[st as keyof typeof ratingCounts] || 0})
                    </button>
                  ))}
                  <button
                    onClick={() => setVerifiedOnly(!verifiedOnly)}
                    className={`px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                      verifiedOnly
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-800 font-semibold'
                        : 'border-[#E8E4DA] text-[#736E65] hover:border-[#171614]'
                    }`}
                  >
                    ✓ Achats vérifiés uniquement
                  </button>
                </div>

                {/* Sort selector */}
                <div className="flex items-center gap-2">
                  <span className="text-[#736E65]">Trier par :</span>
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value as any)}
                    className="bg-[#FAF9F6] border border-[#E8E4DA] px-2.5 py-1 text-xs rounded focus:outline-none focus:border-[#171614]"
                  >
                    <option value="helpful">Les plus utiles (Votes)</option>
                    <option value="recent">Les plus récents</option>
                    <option value="highest">Note la plus haute</option>
                    <option value="lowest">Note la plus basse</option>
                  </select>
                </div>

              </div>

              {/* Reviews List */}
              <div className="space-y-4">
                {filteredReviews.length === 0 ? (
                  <div className="p-8 text-center bg-white border border-[#E8E4DA] text-xs text-[#736E65]">
                    Aucun avis ne correspond aux filtres sélectionnés.{' '}
                    <button
                      onClick={() => { setRatingFilter(null); setVerifiedOnly(false); }}
                      className="text-[#171614] underline font-medium ml-1 cursor-pointer"
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                ) : (
                  filteredReviews.map(rev => {
                    const initials = rev.userName
                      .split(' ')
                      .map(n => n[0])
                      .join('')
                      .toUpperCase()
                      .slice(0, 2);

                    return (
                      <div
                        key={rev.id}
                        className="p-6 bg-white border border-[#E8E4DA] rounded space-y-4 shadow-2xs hover:border-[#171614]/30 transition-colors"
                      >
                        {/* Reviewer Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#F4F1EA] border border-[#E8E4DA] flex items-center justify-center font-serif font-bold text-[#171614] text-xs">
                              {initials}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm text-[#171614]">{rev.userName}</span>
                                <span className="text-xs text-[#736E65]">({rev.userLocation})</span>
                              </div>
                              {rev.verifiedPurchase && (
                                <div className="flex items-center gap-1 text-[11px] text-emerald-800 font-medium mt-0.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Achat Vérifié (Client d'Atelier Certifié)</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <span className="text-[11px] text-[#736E65] font-mono">{rev.date}</span>
                        </div>

                        {/* Stars & Title */}
                        <div>
                          <div className="flex items-center gap-1 mb-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating
                                    ? 'fill-[#B87333] text-[#B87333]'
                                    : 'text-stone-300'
                                }`}
                              />
                            ))}
                            {rev.variantPurchased && (
                              <span className="text-[11px] text-[#736E65] ml-2">
                                Finition : {rev.variantPurchased}
                              </span>
                            )}
                          </div>
                          <h4 className="font-sans text-sm font-bold text-[#171614]">{rev.title}</h4>
                        </div>

                        {/* Review Comment */}
                        <p className="text-xs sm:text-sm text-[#736E65] leading-relaxed font-sans">
                          {rev.comment}
                        </p>

                        {/* Customer Photo attachment if any */}
                        {rev.photos && rev.photos.length > 0 && (
                          <div className="flex gap-2 pt-1">
                            {rev.photos.map((ph, pi) => (
                              <div key={pi} className="w-16 h-16 rounded border border-[#E8E4DA] overflow-hidden">
                                <img src={ph} alt="Photo client" className="w-full h-full object-cover" />
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Helpful & Report Footer (Amazon / Walmart style) */}
                        <div className="flex items-center justify-between pt-3 border-t border-[#E8E4DA]/60 text-xs text-[#736E65]">
                          <div className="flex items-center gap-3">
                            <span className="text-[11px]">Cet avis vous a-t-il été utile ?</span>
                            <button
                              onClick={() => handleVoteHelpful(rev.id)}
                              className={`flex items-center gap-1.5 px-3 py-1 rounded border transition-colors cursor-pointer ${
                                votedHelpful[rev.id]
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                                  : 'bg-[#FAF9F6] border-[#E8E4DA] hover:bg-stone-100 text-[#171614]'
                              }`}
                            >
                              <ThumbsUp className="w-3 h-3" />
                              <span>{votedHelpful[rev.id] ? 'Utile ✓' : `Utile (${rev.helpfulCount || 12})`}</span>
                            </button>
                          </div>

                          <button
                            onClick={() => showToast('Signalement reçu', 'Merci, notre équipe de modération va examiner cet avis.', 'info')}
                            className="hover:text-[#171614] text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <Flag className="w-3 h-3" />
                            <span>Signaler</span>
                          </button>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>

            </div>
          )}

          {/* TAB 4: QUESTIONS & RÉPONSES DES CLIENTS (Amazon Q&A) */}
          {activeTab === 'qna' && (
            <div className="py-8 space-y-8 animate-fade-in">
              
              {/* Q&A Header & Search bar */}
              <div className="p-6 bg-white border border-[#E8E4DA] rounded space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h4 className="font-serif text-xl text-[#171614]">Questions & Réponses des Clients</h4>
                    <p className="text-xs text-[#736E65] mt-0.5">
                      Trouvez des réponses fournies par nos maîtres artisans et notre service conciergerie.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsAskingQuestion(!isAskingQuestion)}
                    className="px-4 py-2 bg-[#171614] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#2E2B27] rounded transition-colors cursor-pointer"
                  >
                    Poser une question
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#736E65] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={qaSearch}
                    onChange={e => setQaSearch(e.target.value)}
                    placeholder="Rechercher une question (ex: entretien, montage, délai, garantie)..."
                    className="w-full pl-9 pr-4 py-2.5 bg-[#FAF9F6] border border-[#E8E4DA] rounded text-xs focus:outline-none focus:border-[#171614]"
                  />
                </div>
              </div>

              {/* Ask Question Form */}
              {isAskingQuestion && (
                <form onSubmit={handleAddQuestion} className="p-6 bg-[#F4F1EA] border border-[#E8E4DA] rounded space-y-3 animate-fade-in">
                  <h5 className="font-semibold text-xs text-[#171614] uppercase tracking-wider">
                    Poser votre question à l'Atelier
                  </h5>
                  <textarea
                    rows={3}
                    required
                    value={newQuestionText}
                    onChange={e => setNewQuestionText(e.target.value)}
                    placeholder="Écrivez votre question ici (ex: Quelle est l'épaisseur exacte du plateau ?)..."
                    className="w-full p-3 bg-white border border-[#E8E4DA] rounded text-xs focus:outline-none focus:border-[#171614]"
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsAskingQuestion(false)}
                      className="px-4 py-2 border border-[#E8E4DA] text-xs font-medium hover:bg-stone-100 rounded cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#171614] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#2E2B27] cursor-pointer"
                    >
                      Envoyer la question
                    </button>
                  </div>
                </form>
              )}

              {/* Q&A List */}
              <div className="space-y-4">
                {filteredQAs.map(item => (
                  <div key={item.id} className="p-6 bg-white border border-[#E8E4DA] rounded space-y-3 shadow-2xs">
                    <div className="flex items-start gap-2.5">
                      <span className="font-bold text-xs text-[#B87333] bg-[#B87333]/10 px-2 py-0.5 rounded">
                        Q :
                      </span>
                      <h5 className="font-semibold text-sm text-[#171614] flex-1">
                        {item.question}
                      </h5>
                    </div>

                    <div className="flex items-start gap-2.5 pl-6 border-l-2 border-[#B87333]/30 ml-2">
                      <span className="font-bold text-xs text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        R :
                      </span>
                      <div className="flex-1 space-y-1 text-xs sm:text-sm text-[#736E65] leading-relaxed">
                        <p>{item.answer}</p>
                        <div className="text-[11px] text-[#736E65] flex items-center gap-2 pt-1">
                          <span>Par <strong>{item.author}</strong></span>
                          <span>•</span>
                          <span>{item.date}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>

        {/* RELATED PIECES */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 pt-16 border-t border-[#E8E4DA]">
            <div className="mb-8">
              <span className="text-xs uppercase tracking-widest text-[#736E65] font-sans font-medium block">
                Harmonies d'Intérieur
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#171614] mt-1">
                Curations Complémentaires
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
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-md">
          <button
            onClick={() => setIsZoomOpen(false)}
            className="absolute top-6 right-6 text-white/80 hover:text-white p-2 cursor-pointer"
            aria-label="Fermer l'agrandissement"
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={activeImage}
            alt={selectedProduct.name}
            className="max-h-[90vh] max-w-[90vw] object-contain shadow-2xl rounded"
          />
        </div>
      )}

      {/* AMAZON / WALMART STYLE SHARE MODAL */}
      {isShareOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs"
          onClick={() => setIsShareOpen(false)}
        >
          <div
            className="bg-white border border-[#E8E4DA] rounded-md max-w-md w-full p-6 space-y-5 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Partager cet article"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-3">
              <div className="flex items-center gap-2">
                <Share2 className="w-4 h-4 text-[#171614]" />
                <h4 className="font-sans text-base font-bold text-[#171614]">
                  Partager ce produit
                </h4>
              </div>
              <button
                onClick={() => setIsShareOpen(false)}
                className="text-[#736E65] hover:text-[#171614] p-1 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Product Mini Card Preview */}
            <div className="flex items-center gap-3.5 p-3 bg-[#FAF9F6] border border-[#E8E4DA] rounded">
              <img
                src={selectedProduct.images[0]}
                alt={selectedProduct.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 object-cover rounded border border-[#E8E4DA] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#171614] truncate">
                  {selectedProduct.name}
                </p>
                <p className="text-[11px] text-[#736E65] truncate mt-0.5">
                  {selectedProduct.category}
                </p>
                <p className="text-sm font-bold text-[#171614] mt-1 tabular-nums">
                  ${selectedVariant.price.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Primary Copy Link Button (Amazon/Walmart style) */}
            <button
              onClick={handleCopyShareLink}
              className={`w-full py-3 px-4 rounded font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                copiedLink
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-[#171614] border-[#171614] text-white hover:bg-[#2E2B27]'
              }`}
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Lien copié dans le presse-papiers !</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" />
                  <span>Copier le lien du produit</span>
                </>
              )}
            </button>

            {/* Social & App Share Channels */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${selectedProduct.name} - ${directProductUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 px-3 border border-[#E8E4DA] rounded hover:bg-[#F4F1EA] text-[#171614] font-medium transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>

              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(selectedProduct.name)}&url=${encodeURIComponent(directProductUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 px-3 border border-[#E8E4DA] rounded hover:bg-[#F4F1EA] text-[#171614] font-medium transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-[#171614]" />
                <span>X / Twitter</span>
              </a>

              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(directProductUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 px-3 border border-[#E8E4DA] rounded hover:bg-[#F4F1EA] text-[#171614] font-medium transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-blue-600" />
                <span>Facebook</span>
              </a>

              <a
                href={`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(directProductUrl)}&description=${encodeURIComponent(selectedProduct.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 px-3 border border-[#E8E4DA] rounded hover:bg-[#F4F1EA] text-[#171614] font-medium transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-red-600" />
                <span>Pinterest</span>
              </a>

              <a
                href={`mailto:?subject=${encodeURIComponent(`Découvre ce produit : ${selectedProduct.name}`)}&body=${encodeURIComponent(`Je voulais partager cet article avec toi :\n${selectedProduct.name} ($${selectedVariant.price.toFixed(2)})\n${directProductUrl}`)}`}
                className="flex items-center justify-center gap-2 py-2.5 px-3 border border-[#E8E4DA] rounded hover:bg-[#F4F1EA] text-[#171614] font-medium transition-colors"
              >
                <Mail className="w-4 h-4 text-[#B87333]" />
                <span>E-mail</span>
              </a>

              <button
                onClick={handleNativeShare}
                className="flex items-center justify-center gap-2 py-2.5 px-3 border border-[#E8E4DA] rounded hover:bg-[#F4F1EA] text-[#171614] font-medium transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#736E65]" />
                <span>Autres...</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WRITE A REVIEW MODAL (Walmart/Amazon style) */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-[#E8E4DA] rounded max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl animate-scale-in">
            <div className="flex items-center justify-between border-b border-[#E8E4DA] pb-3">
              <div>
                <h4 className="font-serif text-2xl text-[#171614]">Rédiger un avis client</h4>
                <p className="text-xs text-[#736E65] mt-0.5">Pour {selectedProduct.name}</p>
              </div>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="text-[#736E65] hover:text-[#171614] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddReview} className="space-y-4">
              {/* Star rating selector */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1.5">
                  Votre note globale *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReviewRating(star)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= newReviewRating
                            ? 'fill-[#B87333] text-[#B87333]'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-semibold text-[#171614] ml-2">
                    {newReviewRating === 5 && '5/5 — Exceptionnel, je recommande vivement'}
                    {newReviewRating === 4 && '4/5 — Très bien, haute qualité'}
                    {newReviewRating === 3 && '3/5 — Conforme'}
                    {newReviewRating <= 2 && `${newReviewRating}/5 — À améliorer`}
                  </span>
                </div>
              </div>

              {/* Author and location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    Votre Nom ou Pseudonyme *
                  </label>
                  <input
                    type="text"
                    required
                    value={newReviewAuthor}
                    onChange={e => setNewReviewAuthor(e.target.value)}
                    placeholder="ex: Laurence de B."
                    className="w-full bg-[#FAF9F6] border border-[#E8E4DA] px-3 py-2 text-xs rounded focus:outline-none focus:border-[#171614]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                    Ville ou Pays
                  </label>
                  <input
                    type="text"
                    value={newReviewCity}
                    onChange={e => setNewReviewCity(e.target.value)}
                    placeholder="ex: Genève, Suisse"
                    className="w-full bg-[#FAF9F6] border border-[#E8E4DA] px-3 py-2 text-xs rounded focus:outline-none focus:border-[#171614]"
                  />
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                  Titre de l’avis *
                </label>
                <input
                  type="text"
                  required
                  value={newReviewTitle}
                  onChange={e => setNewReviewTitle(e.target.value)}
                  placeholder="ex: Une présence sculpturale remarquable"
                  className="w-full bg-[#FAF9F6] border border-[#E8E4DA] px-3 py-2 text-xs rounded focus:outline-none focus:border-[#171614]"
                />
              </div>

              {/* Comment */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1">
                  Votre commentaire détaillé *
                </label>
                <textarea
                  rows={4}
                  required
                  value={newReviewText}
                  onChange={e => setNewReviewText(e.target.value)}
                  placeholder="Décrivez les finitions, la texture, l'emballage et la livraison..."
                  className="w-full bg-[#FAF9F6] border border-[#E8E4DA] p-3 text-xs rounded focus:outline-none focus:border-[#171614]"
                />
              </div>

              {/* Photo upload simulation */}
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#171614] font-semibold mb-1 flex items-center justify-between">
                  <span>Ajouter une photo de mise en situation (Optionnel)</span>
                  <span className="text-[10px] text-[#736E65]">JPG, PNG</span>
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAttachedPhotoSim(selectedProduct.images[0]);
                      showToast('Photo ajoutée', 'Aperçu photo d’ambiance intégré.', 'info');
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 border border-dashed border-[#E8E4DA] hover:border-[#171614] text-xs text-[#736E65] rounded cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{attachedPhotoSim ? 'Photo attachée ✓' : 'Sélectionner une photo'}</span>
                  </button>
                  {attachedPhotoSim && (
                    <div className="w-10 h-10 rounded border border-[#E8E4DA] overflow-hidden relative">
                      <img src={attachedPhotoSim} alt="Aperçu" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8E4DA]">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-4 py-2.5 border border-[#E8E4DA] text-xs font-semibold hover:bg-stone-100 rounded cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#171614] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#2E2B27] rounded transition-colors cursor-pointer"
                >
                  Publier l'avis vérifié
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
