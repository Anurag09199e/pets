export interface MegaMenuLink {
  label: string;
  to: string;
  badge?: string;
}

export interface MegaMenuSection {
  title: string;
  titleBadge?: string;
  titleTo?: string;
  links: MegaMenuLink[];
}

export interface MegaMenuColumn {
  sections: MegaMenuSection[];
}

export interface MegaMenuConfig {
  id: string;
  label: string;
  to: string;
  floatingBadge?: string;
  highlight?: boolean;
  columns?: MegaMenuColumn[];
}

const dogShop = (category: string, sub?: string) =>
  `/shop?category=${encodeURIComponent(category)}${sub ? `&sub=${encodeURIComponent(sub)}` : ''}`;

export const FEATURED_NAV_BRANDS = [
  { name: "Sara's", bg: 'bg-[#103B66]', text: 'text-white', to: '/shop?search=Sara' },
  { name: 'Hearty', bg: 'bg-[#7A1622]', text: 'text-white', to: '/shop?search=Hearty' },
  { name: 'MEOWSI', bg: 'bg-[#2B2626]', text: 'text-white', to: '/shop?search=Meowsi' },
  { name: 'NutriPaws', bg: 'bg-[#6F1727]', text: 'text-white', to: '/shop?search=NutriPaws' },
] as const;

export const MEGA_NAV_ITEMS: MegaMenuConfig[] = [
  {
    id: 'dogs',
    label: 'Dogs',
    to: '/shop?category=Dog+Food',
    columns: [
      {
        sections: [
          {
            title: 'DOG FOOD',
            titleTo: dogShop('Dog Food'),
            links: [
              { label: 'Fresh Meals', to: dogShop('Dog Food', 'Fresh Meals'), badge: 'Expert Nutrition' },
              { label: 'Dry Food', to: dogShop('Dog Food', 'Dry Food') },
              { label: 'Wet Food', to: dogShop('Dog Food', 'Wet Food') },
              { label: 'Grain Free', to: dogShop('Dog Food', 'Grain Free') },
              { label: 'Puppy Food', to: dogShop('Dog Food', 'Puppy Food') },
              { label: 'Hypoallergenic', to: dogShop('Dog Food', 'Hypoallergenic') },
              { label: 'Veterinary Food', to: dogShop('Dog Food', 'Veterinary Food') },
              { label: 'Food Toppers & Gravy', to: dogShop('Dog Food', 'Food Toppers & Gravy') },
              { label: 'All Dog Food', to: dogShop('Dog Food') },
            ],
          },
          {
            title: 'DOG GROOMING',
            titleTo: dogShop('Grooming Products'),
            links: [
              { label: 'Brushes & Combs', to: dogShop('Grooming Products', 'Brushes & Combs') },
              { label: 'Dry Bath, Wipes & Perfume', to: dogShop('Grooming Products', 'Dry Bath & Wipes') },
              { label: 'Ear, Eye & Paw Care', to: dogShop('Grooming Products', 'Ear, Eye & Paw Care') },
              { label: 'Oral Care', to: dogShop('Grooming Products', 'Oral Care') },
              { label: 'Shampoo & Conditioner', to: dogShop('Grooming Products', 'Shampoo & Conditioner') },
              { label: 'Tick & Flea Control', to: dogShop('Grooming Products', 'Tick & Flea Control') },
              { label: 'All Dog Grooming', to: dogShop('Grooming Products') },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'DOG TREATS',
            titleBadge: '#1 TREATS',
            titleTo: dogShop('Dog Food', 'Treats'),
            links: [
              { label: 'Biscuits & Snacks', to: dogShop('Dog Food', 'Biscuits & Snacks') },
              { label: 'Soft & Chewy', to: dogShop('Dog Food', 'Soft & Chewy') },
              { label: 'Natural Treats', to: dogShop('Dog Food', 'Natural Treats') },
              { label: 'Puppy Treats', to: dogShop('Dog Food', 'Puppy Treats') },
              { label: 'Vegetarian Treats', to: dogShop('Dog Food', 'Vegetarian Treats') },
              { label: 'Dental Chew', to: dogShop('Dog Food', 'Dental Chew') },
              { label: 'Grain Free Treat', to: dogShop('Dog Food', 'Grain Free Treat') },
              { label: 'All Dog Treats', to: dogShop('Dog Food', 'Treats') },
            ],
          },
          {
            title: 'WALK ESSENTIALS',
            titleTo: dogShop('Pet Accessories', 'Walk Essentials'),
            links: [
              { label: 'Collar', to: dogShop('Pet Accessories', 'Collar') },
              { label: 'Leash', to: dogShop('Pet Accessories', 'Leash') },
              { label: 'Harness', to: dogShop('Pet Accessories', 'Harness') },
              { label: 'Personalised', to: dogShop('Pet Accessories', 'Personalised') },
              { label: 'All Walk Essentials', to: dogShop('Pet Accessories', 'Walk Essentials') },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'DOG TOYS',
            titleTo: dogShop('Pet Toys'),
            links: [
              { label: 'Balls', to: dogShop('Pet Toys', 'Balls') },
              { label: 'Chew Toys', to: dogShop('Pet Toys', 'Chew Toys') },
              { label: 'Crinkle Toys', to: dogShop('Pet Toys', 'Crinkle Toys') },
              { label: 'Fetch Toys', to: dogShop('Pet Toys', 'Fetch Toys') },
              { label: 'Interactive Toys', to: dogShop('Pet Toys', 'Interactive Toys') },
              { label: 'Plush Toys', to: dogShop('Pet Toys', 'Plush Toys') },
              { label: 'Rope Toys', to: dogShop('Pet Toys', 'Rope Toys') },
              { label: 'Squeaker Toys', to: dogShop('Pet Toys', 'Squeaker Toys') },
              { label: 'All Dog Toys', to: dogShop('Pet Toys') },
            ],
          },
          {
            title: 'DOG BEDDING',
            titleTo: dogShop('Pet Beds'),
            links: [
              { label: 'Mats', to: dogShop('Pet Beds', 'Mats') },
              { label: 'Beds', to: dogShop('Pet Beds', 'Beds') },
              { label: 'Personalised Bedding', to: dogShop('Pet Beds', 'Personalised Bedding') },
              { label: 'Tents', to: dogShop('Pet Beds', 'Tents') },
              { label: 'Blankets & Cushions', to: dogShop('Pet Beds', 'Blankets & Cushions') },
              { label: 'All Dog Bedding', to: dogShop('Pet Beds') },
              { label: 'PetWorld Royal Snooze Bed', to: dogShop('Pet Beds', 'Royal Snooze Bed') },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'DOG CLOTHING & ACCESSORIES',
            titleTo: dogShop('Pet Clothing'),
            links: [
              { label: 'T-Shirts & Dresses', to: dogShop('Pet Clothing', 'T-Shirts & Dresses') },
              { label: 'Bow Ties & Bandanas', to: dogShop('Pet Clothing', 'Bow Ties & Bandanas') },
              { label: 'Raincoats', to: dogShop('Pet Clothing', 'Raincoats') },
              { label: 'Personalised', to: dogShop('Pet Clothing', 'Personalised') },
              { label: 'Sweatshirts', to: dogShop('Pet Clothing', 'Sweatshirts') },
              { label: 'Sweaters', to: dogShop('Pet Clothing', 'Sweaters') },
              { label: 'Jackets', to: dogShop('Pet Clothing', 'Jackets') },
              { label: 'Shoes & Socks', to: dogShop('Pet Clothing', 'Shoes & Socks') },
              { label: 'All Dog Clothing', to: dogShop('Pet Clothing') },
            ],
          },
          {
            title: 'DOG BOWLS & DINERS',
            titleTo: dogShop('Pet Accessories', 'Bowls & Diners'),
            links: [
              { label: 'Bowls', to: dogShop('Pet Accessories', 'Bowls') },
              { label: 'Diners', to: dogShop('Pet Accessories', 'Diners') },
              { label: 'Travel & Fountain', to: dogShop('Pet Accessories', 'Travel & Fountain') },
              { label: 'All Bowls & Diners', to: dogShop('Pet Accessories', 'Bowls & Diners') },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'DOG HEALTH & HYGIENE',
            titleTo: dogShop('Grooming Products', 'Health & Hygiene'),
            links: [
              { label: 'Oral Care', to: dogShop('Grooming Products', 'Oral Care') },
              { label: 'Supplements', to: dogShop('Grooming Products', 'Supplements') },
              { label: 'Tick & Flea Control', to: dogShop('Grooming Products', 'Tick & Flea Control') },
              { label: 'All Dog Health & Hygiene', to: dogShop('Grooming Products', 'Health & Hygiene') },
            ],
          },
          {
            title: 'DOG TRAVEL & SUPPLIES',
            titleTo: dogShop('Pet Accessories', 'Travel & Supplies'),
            links: [
              { label: 'Crates & Carriers', to: dogShop('Pet Accessories', 'Crates & Carriers') },
              { label: 'Travel Aids', to: dogShop('Pet Accessories', 'Travel Aids') },
              { label: 'All Travel Supplies', to: dogShop('Pet Accessories', 'Travel & Supplies') },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'DOG TRAINING ESSENTIALS',
            titleTo: dogShop('Pet Accessories', 'Training'),
            links: [
              { label: 'Agility', to: dogShop('Pet Accessories', 'Agility') },
              { label: 'All Training Essentials', to: dogShop('Pet Accessories', 'Training') },
              { label: 'Stain & Odour', to: dogShop('Pet Accessories', 'Stain & Odour') },
            ],
          },
          {
            title: "WINTER'26",
            titleBadge: 'NEW',
            titleTo: dogShop('Pet Clothing', 'Winter Collection'),
            links: [],
          },
          {
            title: 'PET LOVERS',
            titleBadge: 'GIFT CARDS',
            titleTo: '/shop?search=Gift+Card',
            links: [],
          },
        ],
      },
    ],
  },
  {
    id: 'cats',
    label: 'Cats',
    to: '/shop?category=Cat+Food',
    columns: [
      {
        sections: [
          {
            title: 'CAT FOOD',
            titleTo: dogShop('Cat Food'),
            links: [
              { label: 'Dry Food', to: dogShop('Cat Food', 'Dry Food') },
              { label: 'Wet Food', to: dogShop('Cat Food', 'Wet Food') },
              { label: 'Kitten Food', to: dogShop('Cat Food', 'Kitten Food'), badge: 'Popular' },
              { label: 'Grain Free', to: dogShop('Cat Food', 'Grain Free') },
              { label: 'Veterinary Food', to: dogShop('Cat Food', 'Veterinary Food') },
              { label: 'All Cat Food', to: dogShop('Cat Food') },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'CAT TREATS',
            titleTo: dogShop('Cat Food', 'Treats'),
            links: [
              { label: 'Creamy Treats', to: dogShop('Cat Food', 'Creamy Treats') },
              { label: 'Crunchy Bites', to: dogShop('Cat Food', 'Crunchy Bites') },
              { label: 'Dental Treats', to: dogShop('Cat Food', 'Dental Treats') },
              { label: 'Freeze-Dried', to: dogShop('Cat Food', 'Freeze-Dried') },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'CAT LITTER & HYGIENE',
            titleTo: dogShop('Grooming Products', 'Cat Litter'),
            links: [
              { label: 'Clumping Litter', to: dogShop('Grooming Products', 'Clumping Litter') },
              { label: 'Litter Boxes & Scoops', to: dogShop('Grooming Products', 'Litter Boxes') },
              { label: 'Odour Control', to: dogShop('Grooming Products', 'Odour Control') },
              { label: 'Brushes & Wipes', to: dogShop('Grooming Products', 'Brushes & Wipes') },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'TREES, TOYS & BEDS',
            titleTo: dogShop('Pet Beds', 'Cat Trees'),
            links: [
              { label: 'Cat Trees & Scratchers', to: dogShop('Pet Beds', 'Cat Trees') },
              { label: 'Interactive Toys', to: dogShop('Pet Toys', 'Cat Toys') },
              { label: 'Cozy Caves & Beds', to: dogShop('Pet Beds', 'Cat Beds') },
              { label: 'Crates & Carriers', to: dogShop('Pet Accessories', 'Cat Carriers') },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'brands',
    label: 'Brands',
    to: '/categories',
    columns: [
      {
        sections: [
          {
            title: 'TOP NUTRITION BRANDS',
            links: [
              { label: 'Farmina', to: '/shop?search=Farmina' },
              { label: 'Royal Canin', to: '/shop?search=Royal+Canin' },
              { label: 'Drools', to: '/shop?search=Drools' },
              { label: 'Pedigree', to: '/shop?search=Pedigree' },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'CAT & CARE BRANDS',
            links: [
              { label: 'Whiskas', to: '/shop?search=Whiskas' },
              { label: 'Himalaya', to: '/shop?search=Himalaya' },
              { label: 'Trixie', to: '/shop?search=Trixie' },
              { label: 'Nutro', to: '/shop?search=Nutro' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'hub',
    label: 'PetWorld Hub',
    to: '/adoption',
    columns: [
      {
        sections: [
          {
            title: 'COMPANIONS & COMMUNITY',
            links: [
              { label: 'Verified Animal Marketplace', to: '/animals', badge: 'Verified' },
              { label: 'Compliance & Welfare Rules', to: '/animals#compliance' },
              { label: 'Adopt Joy — Rescue Pets', to: '/adoption' },
              { label: 'My Adoption Applications', to: '/my-adoption-applications' },
            ],
          },
        ],
      },
      {
        sections: [
          {
            title: 'PET PARENT GUIDES',
            links: [
              { label: 'Puppy Training Tips', to: '/services/training' },
              { label: 'Nutrition & Portion Guide', to: '/shop?category=Dog+Food' },
              { label: 'All Pet Categories', to: '/categories' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'spa',
    label: 'Pet Spa',
    to: '/services/grooming',
    floatingBadge: 'NEW',
    columns: [
      {
        sections: [
          {
            title: 'PET SPA & SERVICES',
            links: [
              { label: 'Pet Grooming & Spa', to: '/services/grooming', badge: 'Popular' },
              { label: 'Veterinary Doctors', to: '/services/veterinary' },
              { label: 'Pet Boarding', to: '/services/boarding' },
              { label: 'Pet Training', to: '/services/training' },
              { label: 'Dog Walking', to: '/services/walking' },
              { label: 'Pet Sitting', to: '/services/sitting' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'offers',
    label: 'Offer Zone',
    to: '/shop',
    floatingBadge: '60% Off',
    highlight: true,
  },
  {
    id: 'seller',
    label: 'Become a Seller',
    to: '/seller-register',
  },
];
