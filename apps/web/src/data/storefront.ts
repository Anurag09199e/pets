import type { FooterColumn } from '@petworld/ui';

export const CATEGORY_TILES = [
  { slug: 'dog-food', label: 'Dog Food', bg: 'bg-[#FDF2E9]' },
  { slug: 'cat-food', label: 'Cat Food', bg: 'bg-[#EAF4FA]' },
  { slug: 'treats', label: 'Treats', bg: 'bg-[#FCEEF1]' },
  { slug: 'beds-scratchers', label: 'Beds & Scratchers', bg: 'bg-[#FCF7E3]' },
  { slug: 'toys', label: 'Toys', bg: 'bg-[#EAF7F0]' },
  { slug: 'bowls-dishes', label: 'Bowls & Dishes', bg: 'bg-[#FDF3E7]' },
  { slug: 'carriers', label: 'Carriers', bg: 'bg-[#EAF2FA]' },
  { slug: 'grooming-litter', label: 'Grooming & Care', bg: 'bg-[#F8EEF4]' },
] as const;

export const SHOP_CATEGORIES = [
  'All Categories',
  'Dog Food',
  'Cat Food',
  'Bird Food',
  'Pet Toys',
  'Pet Accessories',
  'Grooming Products',
  'Pet Beds',
  'Pet Clothing',
  'Aquatic Supplies',
] as const;

export const PARTNER_BRANDS = [
  'Farmina',
  'Royal Canin',
  'Drools',
  'Pedigree',
  'Whiskas',
  'Himalaya',
  'Trixie',
  'Nutro',
] as const;

export const EDITORIAL_ARTICLES = [
  {
    id: 'training-tips',
    title: '10 Dog Training Tips Every New Pet Parent Should Know',
    category: 'Training',
    tag: 'Dogs',
    imageUrl: '/images/article-training.jpg',
    readTime: '5 min read',
  },
  {
    id: 'cat-sleep',
    title: 'How Do I Know If My Cat Is Sleeping Too Much?',
    category: 'Health',
    tag: 'Cats',
    imageUrl: '/images/article-cat-sleep.jpg',
    readTime: '4 min read',
  },
  {
    id: 'portion-control',
    title: 'The Importance of Portion Control for Your Cat’s Health',
    category: 'Nutrition',
    tag: 'Cats',
    imageUrl: '/images/article-portion.jpg',
    readTime: '6 min read',
  },
] as const;

export const SERVICE_CATEGORIES = [
  {
    id: 'veterinary',
    title: 'Veterinary Doctors',
    description: 'Consult licensed vets for checkups, vaccinations, and preventive pet care.',
    bgClass: 'bg-[#FCF7E3]',
    badge: 'Licensed',
  },
  {
    id: 'grooming',
    title: 'Pet Grooming',
    description: 'Gentle baths, breed-specific haircuts, nail trims, and spa care at salons or home.',
    bgClass: 'bg-[#EAF4FA]',
    badge: 'Popular',
  },
  {
    id: 'boarding',
    title: 'Pet Boarding',
    description: 'Safe, comfortable overnight stays with vetted caretakers and daily updates.',
    bgClass: 'bg-[#FDF2E9]',
    badge: 'Trusted',
  },
  {
    id: 'training',
    title: 'Pet Training',
    description: 'Positive-reinforcement obedience, puppy socialization, and behavior support.',
    bgClass: 'bg-[#FCEEF1]',
    badge: 'Certified',
  },
  {
    id: 'walking',
    title: 'Pet Walking',
    description: 'Reliable daily walks tailored to your dog’s pace, energy level, and schedule.',
    bgClass: 'bg-[#EAF7F0]',
    badge: 'Local',
  },
  {
    id: 'sitting',
    title: 'Pet Sitting',
    description: 'Loving in-home drop-in visits, feeding, and companionship while you are away.',
    bgClass: 'bg-[#F8EEF4]',
    badge: 'Verified',
  },
] as const;

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Categories',
    links: [
      { label: 'Dog Food', href: '/shop?category=Dog+Food' },
      { label: 'Cat Food', href: '/shop?category=Cat+Food' },
      { label: 'Treats & Toys', href: '/shop?category=Pet+Toys' },
      { label: 'Beds & Scratchers', href: '/shop?category=Pet+Beds' },
      { label: 'Grooming & Care', href: '/shop?category=Grooming+Products' },
      { label: 'Aquatic Supplies', href: '/shop?category=Aquatic+Supplies' },
    ],
  },
  {
    title: 'Companions',
    links: [
      { label: 'Animal Marketplace', href: '/animals' },
      { label: 'Compliance Rules', href: '/animals#compliance' },
      { label: 'Pet Adoption', href: '/adoption' },
      { label: 'My Applications', href: '/my-adoption-applications' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Veterinary Care', href: '/services/veterinary' },
      { label: 'Pet Grooming', href: '/services/grooming' },
      { label: 'Boarding & Sitting', href: '/services/boarding' },
      { label: 'Training & Walking', href: '/services/training' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'My Orders', href: '/my-orders' },
      { label: 'My Bookings', href: '/my-bookings' },
      { label: 'Wishlist', href: '/wishlist' },
      { label: 'User Profile', href: '/profile' },
    ],
  },
  {
    title: 'Partner',
    links: [
      { label: 'Become a Seller', href: '/seller-register' },
      { label: 'Login', href: '/login' },
      { label: 'Sign Up', href: '/signup' },
      { label: 'PetWorld Guide', href: '/categories' },
    ],
  },
];

export const INDIAN_CITIES = [
  'Bengaluru',
  'Mumbai',
  'Delhi NCR',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
] as const;
