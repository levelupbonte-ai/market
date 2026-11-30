import { ProductReview } from '../types';

interface ReviewTemplate {
  name: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  helpfulCount: number;
  photos?: string[];
}

const CATEGORY_REVIEWS: Record<string, ReviewTemplate[]> = {
  Furniture: [
    {
      name: 'Éléonore de Saint-Germain',
      location: 'Paris, France',
      rating: 5,
      date: '2026-08-28',
      title: 'Une présence sculpturale exceptionnelle',
      comment: 'Reçu via livraison gants blancs. La masse du bois massif et la précision des assemblages à tenon et mortaise sont dignes des plus grands ébénistes. Le grain du bois capte la lumière naturelle avec une chaleur indicible.',
      helpfulCount: 42
    },
    {
      name: 'Kenji Takahashi',
      location: 'Kyoto, Japan',
      rating: 5,
      date: '2026-07-14',
      title: 'Perfection du minimalisme Wabi-Sabi',
      comment: 'Cet équilibre entre monumentalité et pureté formelle est rare. Les patines minérales et la finition à la cire d’abeille naturelle confèrent un toucher satiné remarquable. Aucune odeur chimique, un emballage sur mesure exemplaire.',
      helpfulCount: 31
    },
    {
      name: 'Marcus Sterling',
      location: 'London, UK',
      rating: 4,
      date: '2026-06-03',
      title: 'Qualité muséale, prévoir deux personnes pour l’installation',
      comment: 'La pièce est nettement plus lourde et dense que sur les photos de studio, ce qui témoigne d’un matériau plein sans aucun compromis. Un investissement intemporel pour notre salon de réception.',
      helpfulCount: 19
    },
    {
      name: 'Isabella Rossi',
      location: 'Milan, Italy',
      rating: 5,
      date: '2026-05-19',
      title: 'Dépasse toutes mes attentes d’architecte d’intérieur',
      comment: 'Intégrée dans un projet résidentiel privé. Les clients sont conquis par la pureté des lignes et l’assise parfaitement ergonomique malgré son allure résolument sculpturale.',
      helpfulCount: 15
    }
  ],
  Lighting: [
    {
      name: 'Claire Beauchamp',
      location: 'Geneva, Switzerland',
      rating: 5,
      date: '2026-09-02',
      title: 'Lumière diffuse chaleureuse et laiton massif brossé',
      comment: 'L’intensité lumineuse est parfaitement équilibrée, ne crée aucun éblouissement et projette une ombre architecturale apaisante. Le laiton patiné à la main dégage une élégance noble et discrète.',
      helpfulCount: 38
    },
    {
      name: 'Arthur Pendelton',
      location: 'New York, NY',
      rating: 5,
      date: '2026-08-11',
      title: 'Comme une sculpture illuminée',
      comment: 'Installé dans notre bibliothèque. La précision de l’assemblage et le variateur progressif offrent une ambiance feutrée incomparable en soirée. Emballage antichoc en feutre de laine admirable.',
      helpfulCount: 27
    },
    {
      name: 'Astrid Lindholm',
      location: 'Stockholm, Sweden',
      rating: 4,
      date: '2026-06-25',
      title: 'Sublime diffusion, connecteur soigné',
      comment: 'La gradation est douce et fluide. Le câble tissé en coton lin noir est un vrai détail de haute facture. Pièce maîtresse de notre salle à manger.',
      helpfulCount: 14
    }
  ],
  Ceramics: [
    {
      name: 'Solène Mercier',
      location: 'Lyon, France',
      rating: 5,
      date: '2026-09-18',
      title: 'L’émotion de la terre chamottée',
      comment: 'Chaque micro-cratère et variation de l’émail témoigne de la cuisson grand feu. Une pièce vivante qui retient la lumière et sublime les bouquets sauvages ou les branches de cerisier.',
      helpfulCount: 45
    },
    {
      name: 'Julian Vance',
      location: 'San Francisco, CA',
      rating: 5,
      date: '2026-08-04',
      title: 'Texture tactile d’une délicatesse minérale',
      comment: 'Le poids est substantiel, le fond est poli avec soin pour protéger les surfaces en bois sans rayer. C’est le troisième objet de cette manufacture que j’acquiers.',
      helpfulCount: 22
    },
    {
      name: 'Matteo Moretti',
      location: 'Florence, Italy',
      rating: 4,
      date: '2026-07-09',
      title: 'Une vraie pièce d’artisanat',
      comment: 'Les légères variations chromatiques par rapport à la photo confirment la fabrication artisanale pièce par pièce. Très belle céramique.',
      helpfulCount: 18
    }
  ],
  'Leather Goods': [
    {
      name: 'Alexander Ward',
      location: 'Edinburgh, UK',
      rating: 5,
      date: '2026-09-12',
      title: 'Cuir pleine fleur tanné au végétal irréprochable',
      comment: 'L’odeur du cuir naturel au déballage est enivrante. La tranche cirée au fer chaud et le cousu sellier garantissent des décennies de résistance. La patine commence déjà à s’enrichir magnifiquement.',
      helpfulCount: 52
    },
    {
      name: 'Chantal Moreau',
      location: 'Brussels, Belgium',
      rating: 5,
      date: '2026-08-19',
      title: 'Finitions de haute maroquinerie',
      comment: 'Bouclerie en laiton massif tourné, doublure en agneau velours soyeuse. Une élégance discrète sans logo ostentatoire, exactement ce que je recherchais.',
      helpfulCount: 29
    },
    {
      name: 'Devon Miller',
      location: 'Toronto, Canada',
      rating: 5,
      date: '2026-06-30',
      title: 'Le meilleur portefeuille / accessoire de ma collection',
      comment: 'Compact, robuste et d’une ergonomie exemplaire. Reçu dans son coffret en carton rigide texturé avec certificat d’atelier numéroté.',
      helpfulCount: 21
    }
  ],
  Fragrance: [
    {
      name: 'Camille de L’Espinasse',
      location: 'Grasse, France',
      rating: 5,
      date: '2026-09-24',
      title: 'Sillage enveloppant et tenue exceptionnelle',
      comment: 'Des matières premières nobles : l’iris pallida et le santal blanc se déploient avec une subtilité poudrée remarquable. Évolution sur peau fascinante pendant plus de 12 heures.',
      helpfulCount: 64
    },
    {
      name: 'Liam Hemsworth',
      location: 'Melbourne, Australia',
      rating: 5,
      date: '2026-08-22',
      title: 'Complexe, boisé et profondément apaisant',
      comment: 'Le flacon en verre soufflé lourd avec son capot en laiton est un objet d’art en soi. La fragrance est intime, jamais écœurante, toujours remarquée avec compliment.',
      helpfulCount: 37
    },
    {
      name: 'Serena Patel',
      location: 'Chicago, IL',
      rating: 4,
      date: '2026-07-15',
      title: 'Une signature olfactive sophistiquée',
      comment: 'Notes de tête résineuses très séduisantes qui s’adoucissent vers un cœur ambré feutré. Parfait pour les journées d’automne et les soirées intimistes.',
      helpfulCount: 16
    }
  ],
  'Watches & Jewelry': [
    {
      name: 'Henri de Courcel',
      location: 'Geneva, Switzerland',
      rating: 5,
      date: '2026-09-10',
      title: 'Mouvement d’une précision remarquable et finitions irréprochables',
      comment: 'Le boîtier et le cadran offrent une lisibilité superbe sous toutes les lumières. Livré dans son écrin officiel scellé avec certificat d’authenticité.',
      helpfulCount: 44
    },
    {
      name: 'Nadia Benali',
      location: 'Paris, France',
      rating: 5,
      date: '2026-08-18',
      title: 'Élégance intemporelle',
      comment: 'Exactement conforme aux photographies. Le confort au poignet est immédiat et la qualité des matériaux inspire confiance dès l’ouverture du coffret.',
      helpfulCount: 28
    }
  ],
  'Home & Kitchen': [
    {
      name: 'Chef Julien Bernard',
      location: 'Lyon, France',
      rating: 5,
      date: '2026-09-05',
      title: 'Robustesse professionnelle en cuisine',
      comment: 'Excellente tenue à la chaleur et prise en main parfaitement équilibrée. Utilisé quotidiennement sans la moindre trace d’usure.',
      helpfulCount: 33
    },
    {
      name: 'Marie-Claire Dubois',
      location: 'Bordeaux, France',
      rating: 4,
      date: '2026-07-22',
      title: 'Design soigné et très fonctionnel',
      comment: 'Nettoyage facile, matériaux sains et livraison rapide. Je recommande sans hésiter pour équiper une cuisine moderne.',
      helpfulCount: 19
    }
  ],
  'Electronics & Audio': [
    {
      name: 'Thomas Lefèvre',
      location: 'Montreal, Canada',
      rating: 5,
      date: '2026-09-14',
      title: 'Performances de pointe et autonomie solide',
      comment: 'Produit neuf scellé d’origine, mise en route instantanée. La qualité d’affichage et la réactivité sont au niveau attendu.',
      helpfulCount: 51
    },
    {
      name: 'Sophie Laurent',
      location: 'Brussels, Belgium',
      rating: 5,
      date: '2026-08-08',
      title: 'Expédition sécurisée et conforme',
      comment: 'Emballage renforcé avec numéro de série vérifiable. Très satisfait du rapport qualité-prix et du suivi de commande.',
      helpfulCount: 24
    }
  ],
  'Fashion & Footwear': [
    {
      name: 'Lucas Moreau',
      location: 'Paris, France',
      rating: 5,
      date: '2026-09-01',
      title: 'Coupe impeccable et finitions solides',
      comment: 'Taille parfaitement conforme au guide habituel. Coutures nettes, matières confortables et rendu fidèle aux visuels.',
      helpfulCount: 29
    },
    {
      name: 'Inès Girard',
      location: 'Marseille, France',
      rating: 4,
      date: '2026-07-29',
      title: 'Très confortable dès le premier jour',
      comment: 'Belle qualité textile et livraison rapide dans un coffret protégé.',
      helpfulCount: 15
    }
  ],
  'Sports & Outdoors': [
    {
      name: 'Antoine Mercier',
      location: 'Annecy, France',
      rating: 5,
      date: '2026-09-06',
      title: 'Équipement fiable et résistant',
      comment: 'Parfait équilibre et excellente adhérence en conditions réelles. Conçu pour durer sur le terrain.',
      helpfulCount: 22
    },
    {
      name: 'Clara Fontaine',
      location: 'Toulouse, France',
      rating: 5,
      date: '2026-08-03',
      title: 'Conforme aux attentes des pratiquants réguliers',
      comment: 'Matériaux durables et livraison soignée. Très bon achat.',
      helpfulCount: 12
    }
  ]
};

export function generateProductReviews(productId: string, productName: string, category: string): ProductReview[] {
  const templates = CATEGORY_REVIEWS[category] || CATEGORY_REVIEWS.Furniture;
  
  return templates.map((tpl, idx) => ({
    id: `rev-${productId}-${idx + 1}`,
    userName: tpl.name,
    userLocation: tpl.location,
    rating: tpl.rating,
    date: tpl.date,
    title: tpl.title,
    comment: tpl.comment,
    verifiedPurchase: true,
    helpfulCount: tpl.helpfulCount,
    userHelpful: false,
    variantPurchased: idx === 0 ? 'Édition Atelier Signée' : 'Finition Naturelle d’Origine'
  }));
}
