import 'dotenv/config';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import mongoose from 'mongoose';
import { Category } from '../modules/categories/category.model.js';
import { Product } from '../modules/products/product.model.js';

interface SeedProduct {
  name: string;
  brand: string;
  subcategory: string;
  price: number;
  salePrice?: number;
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  sellerName: string;
  description: string;
}

interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  colorBg: string;
  colorAccent: string;
  glyph: string;
  subcategories: string[];
  products: SeedProduct[];
}

const SELLERS = {
  paws: new mongoose.Types.ObjectId('676000000000000000000101'),
  tails: new mongoose.Types.ObjectId('676000000000000000000102'),
  whisker: new mongoose.Types.ObjectId('676000000000000000000103'),
  aqua: new mongoose.Types.ObjectId('676000000000000000000104'),
};

const SELLER_ID_BY_NAME: Record<string, mongoose.Types.ObjectId> = {
  'Paws & Pantry India': SELLERS.paws,
  'HappyTails Studio': SELLERS.tails,
  'WhiskerNest Care': SELLERS.whisker,
  'AquaBloom Supplies': SELLERS.aqua,
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const CATALOG: SeedCategory[] = [
  {
    name: 'Dog Food',
    slug: 'dog-food',
    description: 'Wholesome dry kibble, wet meals, fresh nutrition, and grain-free diets for puppies and adult dogs.',
    colorBg: '#FFF1E6',
    colorAccent: '#F16222',
    glyph: 'DF',
    subcategories: ['Fresh Meals', 'Dry Food', 'Wet Food', 'Grain Free', 'Puppy Food', 'Hypoallergenic', 'Veterinary Food', 'Food Toppers & Gravy', 'Treats'],
    products: [
      { name: "Sara's Wholesome Chicken & Brown Rice Fresh Meal (300 g)", brand: "Sara's", subcategory: 'Fresh Meals', price: 299, salePrice: 249, stockQuantity: 85, rating: 4.9, reviewCount: 412, badge: 'Expert Nutrition', sellerName: 'Paws & Pantry India', description: 'Gently cooked human-grade chicken, pumpkin, carrots, and brown rice crafted with canine nutritionists.' },
      { name: 'Farmina N&D Pumpkin Chicken & Pomegranate Adult Dry Food (2.5 kg)', brand: 'Farmina', subcategory: 'Dry Food', price: 2890, salePrice: 2499, stockQuantity: 42, rating: 4.8, reviewCount: 328, badge: 'Bestseller', sellerName: 'Paws & Pantry India', description: 'Low-glycemic dry kibble enriched with real pumpkin, antioxidants, and high-quality Italian chicken protein.' },
      { name: 'Royal Canin Maxi Puppy Starter Dry Food (4 kg)', brand: 'Royal Canin', subcategory: 'Puppy Food', price: 3650, salePrice: 3290, stockQuantity: 30, rating: 4.8, reviewCount: 274, badge: 'New', sellerName: 'Paws & Pantry India', description: 'Supports immune system development and digestive health for large-breed puppies up to 15 months.' },
      { name: 'Drools Focus Grain-Free Salmon & Sweet Potato Dog Food (3 kg)', brand: 'Drools', subcategory: 'Grain Free', price: 1999, salePrice: 1649, stockQuantity: 54, rating: 4.6, reviewCount: 189, sellerName: 'Paws & Pantry India', description: 'Omega-rich salmon formula without corn, soy, or wheat for glossy coats and sensitive tummies.' },
      { name: 'Pedigree Adult Chicken & Vegetables Wet Gravy Pouches (Pack of 15)', brand: 'Pedigree', subcategory: 'Wet Food', price: 825, salePrice: 710, stockQuantity: 120, rating: 4.5, reviewCount: 512, badge: 'Value Pack', sellerName: 'Paws & Pantry India', description: 'Tender chicken chunks simmered in savory gravy packed with zinc, omega fatty acids, and vitamin E.' },
      { name: 'Nutro Limited Ingredient Lamb & Rice Hypoallergenic Kibble (2 kg)', brand: 'Nutro', subcategory: 'Hypoallergenic', price: 2450, salePrice: 2190, stockQuantity: 26, rating: 4.7, reviewCount: 94, sellerName: 'Paws & Pantry India', description: 'Single-source pasture-fed lamb recipe ideal for dogs prone to food sensitivities and itchy skin.' },
      { name: 'Hearty Oven-Baked Chicken & Oats Biscuits (400 g)', brand: 'Hearty', subcategory: 'Treats', price: 349, salePrice: 299, stockQuantity: 140, rating: 4.8, reviewCount: 367, badge: '#1 TREATS', sellerName: 'HappyTails Studio', description: 'Crunchy oven-baked biscuits made with real chicken, rolled oats, and flaxseed with zero artificial colors.' },
      { name: 'Himalaya Healthy Pet Food Digestive Veterinary Diet (1.5 kg)', brand: 'Himalaya', subcategory: 'Veterinary Food', price: 1299, salePrice: 1125, stockQuantity: 38, rating: 4.6, reviewCount: 116, sellerName: 'Paws & Pantry India', description: 'Vet-recommended blend enriched with ginger and prebiotics to calm sensitive digestive tracts.' },
      { name: 'NutriPaws Bone Broth & Turmeric Food Topper (250 ml)', brand: 'NutriPaws', subcategory: 'Food Toppers & Gravy', price: 399, salePrice: 329, stockQuantity: 92, rating: 4.9, reviewCount: 205, badge: 'Popular', sellerName: 'HappyTails Studio', description: 'Slow-simmered nutrient-dense bone broth topper that boosts hydration and tempts picky eaters.' },
      { name: 'Hearty Dental Care Mint & Parsley Chews (Pack of 14)', brand: 'Hearty', subcategory: 'Dental Chew', price: 449, salePrice: 379, stockQuantity: 110, rating: 4.7, reviewCount: 243, sellerName: 'HappyTails Studio', description: 'Ridged chewy dental sticks that help reduce plaque buildup and freshen dog breath naturally.' },
    ],
  },
  {
    name: 'Cat Food',
    slug: 'cat-food',
    description: 'Protein-rich dry kibble, gourmet wet pouches, kitten formulas, and creamy treats loved by felines.',
    colorBg: '#EEF6FB',
    colorAccent: '#1299B8',
    glyph: 'CF',
    subcategories: ['Dry Food', 'Wet Food', 'Kitten Food', 'Grain Free', 'Veterinary Food', 'Creamy Treats', 'Crunchy Bites', 'Freeze-Dried'],
    products: [
      { name: 'Meowsi Tuna & Salmon Jelly Wet Cat Food (Pack of 12)', brand: 'Meowsi', subcategory: 'Wet Food', price: 780, salePrice: 649, stockQuantity: 95, rating: 4.8, reviewCount: 318, badge: 'Bestseller', sellerName: 'WhiskerNest Care', description: 'Grain-free tuna and salmon flakes in hydrating jelly enriched with essential taurine for heart and eye health.' },
      { name: 'Royal Canin Kitten Instinctive Dry Food (2 kg)', brand: 'Royal Canin', subcategory: 'Kitten Food', price: 2150, salePrice: 1899, stockQuantity: 48, rating: 4.9, reviewCount: 289, badge: 'Popular', sellerName: 'WhiskerNest Care', description: 'Tailored energy and calcium balance to support healthy growth in kittens from 4 to 12 months.' },
      { name: 'Whiskas Ocean Fish Adult Dry Cat Food (3 kg)', brand: 'Whiskas', subcategory: 'Dry Food', price: 1199, salePrice: 999, stockQuantity: 112, rating: 4.6, reviewCount: 640, badge: 'Value Pack', sellerName: 'WhiskerNest Care', description: 'Crunchy ocean-fish pockets with tasty soft centers supplying 41 essential nutrients every day.' },
      { name: 'Farmina N&D Prime Chicken & Pomegranate Grain-Free Cat Food (1.5 kg)', brand: 'Farmina', subcategory: 'Grain Free', price: 1995, salePrice: 1750, stockQuantity: 36, rating: 4.9, reviewCount: 174, sellerName: 'WhiskerNest Care', description: '98% animal-origin protein formula with zero grains, peas, or artificial preservatives.' },
      { name: 'NutriPaws Urinary Health Veterinary Cat Diet (1.5 kg)', brand: 'NutriPaws', subcategory: 'Veterinary Food', price: 1650, salePrice: 1450, stockQuantity: 28, rating: 4.7, reviewCount: 83, sellerName: 'WhiskerNest Care', description: 'Balanced mineral profile formulated to promote healthy urinary pH in adult indoor cats.' },
      { name: 'Meowsi Creamy Chicken & Scallop Lickable Treats (10 Tubes)', brand: 'Meowsi', subcategory: 'Creamy Treats', price: 399, salePrice: 319, stockQuantity: 160, rating: 4.9, reviewCount: 511, badge: 'New', sellerName: 'WhiskerNest Care', description: 'Velvety puree tubes for hand-feeding, bonding, or disguising daily supplements effortlessly.' },
      { name: 'Whiskas Temptations Seafood Medley Crunchy Bites (85 g)', brand: 'Whiskas', subcategory: 'Crunchy Bites', price: 199, salePrice: 165, stockQuantity: 200, rating: 4.7, reviewCount: 412, sellerName: 'WhiskerNest Care', description: 'Crunchy outside with a soft savory center under 2 calories per treat for guilt-free rewards.' },
      { name: 'Hearty Freeze-Dried Pure Chicken Breast Cat Cubes (60 g)', brand: 'Hearty', subcategory: 'Freeze-Dried', price: 549, salePrice: 469, stockQuantity: 44, rating: 4.8, reviewCount: 127, sellerName: 'HappyTails Studio', description: 'Single-ingredient freeze-dried raw chicken cubes locking in natural flavor and lean protein.' },
      { name: 'Drools Real Tuna & Shrimp Mousse Kitten Wet Tin (Pack of 6)', brand: 'Drools', subcategory: 'Kitten Food', price: 690, salePrice: 575, stockQuantity: 66, rating: 4.5, reviewCount: 142, sellerName: 'WhiskerNest Care', description: 'Ultra-smooth weaning mousse tailored for tiny kitten jaws and developing immune systems.' },
      { name: 'Farmina Matisse Salmon & Rice Adult Cat Kibble (1.5 kg)', brand: 'Farmina', subcategory: 'Dry Food', price: 1420, salePrice: 1249, stockQuantity: 52, rating: 4.7, reviewCount: 164, sellerName: 'WhiskerNest Care', description: 'Highly digestible salmon kibble enriched with omega-3 and omega-6 for silky fur.' },
    ],
  },
  {
    name: 'Bird Food',
    slug: 'bird-food',
    description: 'Balanced seed blends, nutrient pellets, millet sprays, and mineral treats for domestic pet birds.',
    colorBg: '#FFF8DC',
    colorAccent: '#D97706',
    glyph: 'BF',
    subcategories: ['Seed Mix', 'Pellets', 'Treats', 'Supplements'],
    products: [
      { name: 'Trixie Premium Budgie Balanced Seed Mix (1 kg)', brand: 'Trixie', subcategory: 'Seed Mix', price: 399, salePrice: 329, stockQuantity: 74, rating: 4.7, reviewCount: 138, badge: 'Popular', sellerName: 'Paws & Pantry India', description: 'Dust-free millet, canary seed, and oat groats blend fortified with essential vitamins for budgerigars.' },
      { name: 'NutriPaws Cockatiel Complete Daily Pellets (750 g)', brand: 'NutriPaws', subcategory: 'Pellets', price: 599, salePrice: 499, stockQuantity: 45, rating: 4.8, reviewCount: 82, badge: 'New', sellerName: 'Paws & Pantry India', description: 'Extruded veggie-and-grain pellets designed to prevent selective feeding and improve feather shine.' },
      { name: 'Trixie Sun-Dried Spray Millet Treats (Pack of 6)', brand: 'Trixie', subcategory: 'Treats', price: 299, salePrice: 249, stockQuantity: 105, rating: 4.9, reviewCount: 196, sellerName: 'HappyTails Studio', description: 'Natural golden millet sprays perfect for foraging enrichment and hand-taming budgies and finches.' },
      { name: 'NutriPaws Lovebird Fruit & Nut Blend (1 kg)', brand: 'NutriPaws', subcategory: 'Seed Mix', price: 549, salePrice: 459, stockQuantity: 58, rating: 4.6, reviewCount: 74, sellerName: 'Paws & Pantry India', description: 'Colorful dehydrated papaya, safflower seeds, and sunflower kernels crafted for active lovebirds.' },
      { name: 'Himalaya Avian Calcium & Cuttlebone Holder Set (2 Pack)', brand: 'Himalaya', subcategory: 'Supplements', price: 249, salePrice: 199, stockQuantity: 130, rating: 4.7, reviewCount: 162, sellerName: 'Paws & Pantry India', description: 'Natural calcium source supporting beak trimming, bone strength, and eggshell health.' },
      { name: 'Trixie Finch Micro-Seed Vitality Mix (800 g)', brand: 'Trixie', subcategory: 'Seed Mix', price: 379, salePrice: 319, stockQuantity: 62, rating: 4.6, reviewCount: 53, sellerName: 'Paws & Pantry India', description: 'Fine panicum and niger seed blend tailored for zebra finches and society finches.' },
      { name: 'NutriPaws Honey & Egg Conditioning Bird Sticks (2 Pack)', brand: 'NutriPaws', subcategory: 'Treats', price: 279, salePrice: 229, stockQuantity: 88, rating: 4.5, reviewCount: 91, sellerName: 'HappyTails Studio', description: 'Baked hanging seed sticks with natural honey encouraging active pecking and play.' },
      { name: 'Trixie Conure Daily Fruit-Infused Pellets (900 g)', brand: 'Trixie', subcategory: 'Pellets', price: 899, salePrice: 749, stockQuantity: 33, rating: 4.8, reviewCount: 68, badge: 'Bestseller', sellerName: 'Paws & Pantry India', description: 'Natural mango and berry flavored pellets packed with omega oils for vibrant plumage.' },
      { name: 'NutriPaws Hand-Feeding Baby Bird Formula (500 g)', brand: 'NutriPaws', subcategory: 'Supplements', price: 799, salePrice: 679, stockQuantity: 40, rating: 4.8, reviewCount: 109, sellerName: 'Paws & Pantry India', description: 'Easy-mix smooth rearing formula with probiotics for domestic chicks.' },
      { name: 'Himalaya Liquid Avian Multivitamin Drops (60 ml)', brand: 'Himalaya', subcategory: 'Supplements', price: 329, salePrice: 279, stockQuantity: 96, rating: 4.6, reviewCount: 84, sellerName: 'Paws & Pantry India', description: 'Water-soluble daily vitamins A, D3, E, and B-complex promoting immunity and bright energy.' },
    ],
  },
  {
    name: 'Pet Toys',
    slug: 'pet-toys',
    description: 'Durable chew toys, plush buddies, puzzle feeders, balls, and interactive cat teasers.',
    colorBg: '#ECF7EF',
    colorAccent: '#1F7A4D',
    glyph: 'PT',
    subcategories: ['Balls', 'Chew Toys', 'Crinkle Toys', 'Fetch Toys', 'Interactive Toys', 'Plush Toys', 'Rope Toys', 'Squeaker Toys', 'Cat Toys'],
    products: [
      { name: 'HappyTails Natural Rubber Bounce Ball (2 Pack)', brand: 'HappyTails', subcategory: 'Balls', price: 449, salePrice: 369, stockQuantity: 98, rating: 4.8, reviewCount: 284, badge: 'Popular', sellerName: 'HappyTails Studio', description: 'Extra-bouncy puncture-resistant natural rubber balls safe for aggressive fetch play indoors and outdoors.' },
      { name: 'Trixie Knotted Cotton Tug Rope Toy (Medium)', brand: 'Trixie', subcategory: 'Rope Toys', price: 399, salePrice: 319, stockQuantity: 115, rating: 4.6, reviewCount: 214, sellerName: 'HappyTails Studio', description: 'Tightly braided 100% cotton fibers that gently massage gums and floss teeth during tug sessions.' },
      { name: 'HappyTails Plush Squeaky Duck Buddy', brand: 'HappyTails', subcategory: 'Plush Toys', price: 549, salePrice: 449, stockQuantity: 72, rating: 4.9, reviewCount: 342, badge: 'Bestseller', sellerName: 'HappyTails Studio', description: 'Ultra-soft double-stitched plush toy with a joyful hidden squeaker puppies adore cuddling.' },
      { name: 'Trixie Treat-Dispensing Puzzle Wobbler', brand: 'Trixie', subcategory: 'Interactive Toys', price: 899, salePrice: 749, stockQuantity: 46, rating: 4.8, reviewCount: 168, badge: 'New', sellerName: 'HappyTails Studio', description: 'Mentally stimulating wobble toy that slows down fast eaters and rewards curiosity with kibble.' },
      { name: 'HappyTails Heavy-Duty Nylon Bone Chew Toy', brand: 'HappyTails', subcategory: 'Chew Toys', price: 499, salePrice: 399, stockQuantity: 84, rating: 4.7, reviewCount: 193, sellerName: 'HappyTails Studio', description: 'Bacon-scented BPA-free chew bone built to satisfy strong chewers and save your furniture.' },
      { name: 'Meowsi Feather Wand Interactive Cat Teaser', brand: 'Meowsi', subcategory: 'Cat Toys', price: 299, salePrice: 239, stockQuantity: 132, rating: 4.9, reviewCount: 405, badge: 'Bestseller', sellerName: 'WhiskerNest Care', description: 'Lightweight extendable wand with fluttering natural feathers and tiny bell to spark hunting instincts.' },
      { name: 'HappyTails Crinkle Plush Fox Fetch Toy', brand: 'HappyTails', subcategory: 'Crinkle Toys', price: 479, salePrice: 389, stockQuantity: 67, rating: 4.7, reviewCount: 129, sellerName: 'HappyTails Studio', description: 'Zero-stuffing flat fox filled with crisp crinkle paper for mess-free shakes and throws.' },
      { name: 'Trixie Aero Frisbee Soft Fetch Disc', brand: 'Trixie', subcategory: 'Fetch Toys', price: 599, salePrice: 489, stockQuantity: 58, rating: 4.8, reviewCount: 152, sellerName: 'HappyTails Studio', description: 'Gentle flexible silicone disc that flies smoothly and protects your dog’s mouth on every catch.' },
      { name: 'Meowsi Catnip Mice Trio Pack', brand: 'Meowsi', subcategory: 'Cat Toys', price: 249, salePrice: 199, stockQuantity: 160, rating: 4.6, reviewCount: 277, sellerName: 'WhiskerNest Care', description: 'Three bite-sized plush mice stuffed with organic catnip to keep indoor cats active and happy.' },
      { name: 'HappyTails Squeaker Donut Plush Trio', brand: 'HappyTails', subcategory: 'Squeaker Toys', price: 699, salePrice: 549, stockQuantity: 51, rating: 4.7, reviewCount: 144, sellerName: 'HappyTails Studio', description: 'Colorful mini squeaker donuts made with velvety corduroy fabric for small and medium dogs.' },
    ],
  },
  {
    name: 'Pet Accessories',
    slug: 'pet-accessories',
    description: 'Walk essentials, harnesses, collars, bowls, diners, travel crates, and training aids.',
    colorBg: '#FFE8D9',
    colorAccent: '#C94B14',
    glyph: 'PA',
    subcategories: ['Collar', 'Leash', 'Harness', 'Personalised', 'Walk Essentials', 'Bowls', 'Diners', 'Travel & Fountain', 'Bowls & Diners', 'Crates & Carriers', 'Travel Aids', 'Agility', 'Training', 'Stain & Odour', 'Cat Carriers'],
    products: [
      { name: 'HappyTails Padded No-Pull Chest Harness (Medium)', brand: 'HappyTails', subcategory: 'Harness', price: 1199, salePrice: 949, stockQuantity: 64, rating: 4.9, reviewCount: 312, badge: 'Bestseller', sellerName: 'HappyTails Studio', description: 'Breathable air-mesh no-pull harness with reflective stitching and sturdy front and back D-rings.' },
      { name: 'HappyTails Classic Nylon Adjustable Collar', brand: 'HappyTails', subcategory: 'Collar', price: 399, salePrice: 319, stockQuantity: 120, rating: 4.7, reviewCount: 238, sellerName: 'HappyTails Studio', description: 'Soft-edge webbing collar with quick-release buckle and rust-proof brass ID tag loop.' },
      { name: 'Trixie Shock-Absorbing Reflective Walking Leash (1.5 m)', brand: 'Trixie', subcategory: 'Leash', price: 799, salePrice: 649, stockQuantity: 80, rating: 4.8, reviewCount: 194, sellerName: 'HappyTails Studio', description: 'Cushioned neoprene handle with bungee section to reduce sudden pull jolts on morning walks.' },
      { name: 'HappyTails Personalised Engraved Brass Pet ID Tag', brand: 'HappyTails', subcategory: 'Personalised', price: 349, salePrice: 289, stockQuantity: 150, rating: 4.9, reviewCount: 416, badge: 'Popular', sellerName: 'HappyTails Studio', description: 'Custom laser-engraved name and phone number tag that stays crisp through rain and play.' },
      { name: 'HappyTails Ceramic Anti-Skid Elevated Dog Bowl (900 ml)', brand: 'HappyTails', subcategory: 'Bowls', price: 899, salePrice: 749, stockQuantity: 54, rating: 4.8, reviewCount: 171, sellerName: 'HappyTails Studio', description: 'Lead-free glazed ceramic bowl set on a solid wooden stand for ergonomic posture.' },
      { name: 'Trixie Elevated Stainless Steel Twin Diner', brand: 'Trixie', subcategory: 'Diners', price: 1499, salePrice: 1249, stockQuantity: 38, rating: 4.7, reviewCount: 124, sellerName: 'HappyTails Studio', description: 'Dishwasher-safe twin bowls in a sturdy non-slip iron rack keeping feeding zones tidy.' },
      { name: 'WhiskerNest Whisper-Quiet Pet Water Fountain (2.2 L)', brand: 'WhiskerNest', subcategory: 'Travel & Fountain', price: 2199, salePrice: 1799, stockQuantity: 29, rating: 4.8, reviewCount: 156, badge: 'New', sellerName: 'WhiskerNest Care', description: 'Triple-filtered circulating water stream encouraging cats and small dogs to drink more fresh water.' },
      { name: 'Trixie Airline-Compliant Hard Travel Carrier (Medium)', brand: 'Trixie', subcategory: 'Crates & Carriers', price: 3299, salePrice: 2799, stockQuantity: 22, rating: 4.7, reviewCount: 98, sellerName: 'HappyTails Studio', description: 'Ventilated lockable shell carrier with easy-grip handle for calm vet trips and road travel.' },
      { name: 'HappyTails Enzymatic Stain & Odour Remover Spray (500 ml)', brand: 'HappyTails', subcategory: 'Stain & Odour', price: 449, salePrice: 369, stockQuantity: 90, rating: 4.8, reviewCount: 227, sellerName: 'Paws & Pantry India', description: 'Plant-derived bio-enzymes neutralize tough pet accidents safely on carpets, tiles, and fabrics.' },
      { name: 'Trixie Agility Training Cone & Hurdle Starter Kit', brand: 'Trixie', subcategory: 'Agility', price: 1799, salePrice: 1499, stockQuantity: 25, rating: 4.6, reviewCount: 64, sellerName: 'HappyTails Studio', description: 'Adjustable backyard hurdle cones that build confidence, focus, and healthy daily exercise.' },
    ],
  },
  {
    name: 'Grooming Products',
    slug: 'grooming-products',
    description: 'Gentle shampoos, brushes, wipes, oral care, tick & flea defense, and cat litter hygiene.',
    colorBg: '#F6EFF8',
    colorAccent: '#8B3FA0',
    glyph: 'GP',
    subcategories: ['Brushes & Combs', 'Dry Bath & Wipes', 'Ear, Eye & Paw Care', 'Oral Care', 'Shampoo & Conditioner', 'Tick & Flea Control', 'Supplements', 'Cat Litter', 'Litter Boxes', 'Odour Control'],
    products: [
      { name: 'Himalaya Erina-EP Anti-Tick & Flea Dog Shampoo (450 ml)', brand: 'Himalaya', subcategory: 'Tick & Flea Control', price: 425, salePrice: 359, stockQuantity: 112, rating: 4.8, reviewCount: 540, badge: 'Bestseller', sellerName: 'Paws & Pantry India', description: 'Neem and eucalyptus herbal shampoo that gently cleanses skin and helps repel ticks and fleas.' },
      { name: 'HappyTails Self-Cleaning Slicker Deshedding Brush', brand: 'HappyTails', subcategory: 'Brushes & Combs', price: 649, salePrice: 529, stockQuantity: 76, rating: 4.9, reviewCount: 304, badge: 'Popular', sellerName: 'HappyTails Studio', description: 'Rounded comfort-tip bristles lift loose undercoat and release fur in one button press.' },
      { name: 'Himalaya Fresh Coat Waterless Dry Bath Foam (150 ml)', brand: 'Himalaya', subcategory: 'Dry Bath & Wipes', price: 299, salePrice: 249, stockQuantity: 98, rating: 4.7, reviewCount: 221, sellerName: 'Paws & Pantry India', description: 'No-rinse soothing foam ideal for quick cleanups between baths or chilly monsoon evenings.' },
      { name: 'HappyTails Shea Butter Paw Balm & Nose Soother (50 g)', brand: 'HappyTails', subcategory: 'Ear, Eye & Paw Care', price: 349, salePrice: 289, stockQuantity: 85, rating: 4.9, reviewCount: 187, sellerName: 'HappyTails Studio', description: 'Lick-safe organic beeswax and shea butter balm repairing dry, cracked paw pads.' },
      { name: 'Trixie Enzymatic Dental Care Toothbrush & Paste Kit', brand: 'Trixie', subcategory: 'Oral Care', price: 499, salePrice: 399, stockQuantity: 64, rating: 4.6, reviewCount: 145, sellerName: 'Paws & Pantry India', description: 'Mint-flavored gentle toothpaste paired with dual-head brush and finger sleeve for easy brushing.' },
      { name: 'NutriPaws Oatmeal & Aloe Soothing Shampoo (300 ml)', brand: 'NutriPaws', subcategory: 'Shampoo & Conditioner', price: 499, salePrice: 419, stockQuantity: 74, rating: 4.8, reviewCount: 192, badge: 'New', sellerName: 'HappyTails Studio', description: 'Soap-free pH-balanced oatmeal wash calming sensitive skin while leaving coats cloud-soft.' },
      { name: 'Meowsi Lavender Bentonite Clumping Cat Litter (10 kg)', brand: 'Meowsi', subcategory: 'Cat Litter', price: 799, salePrice: 649, stockQuantity: 90, rating: 4.8, reviewCount: 412, badge: 'Value Pack', sellerName: 'WhiskerNest Care', description: '99% dust-free fast-clumping natural clay litter with gentle lavender odour lock.' },
      { name: 'Meowsi Covered Odor-Control Litter Box with Scoop', brand: 'Meowsi', subcategory: 'Litter Boxes', price: 1899, salePrice: 1549, stockQuantity: 32, rating: 4.7, reviewCount: 129, sellerName: 'WhiskerNest Care', description: 'High-wall hooded litter tray with charcoal filter flap minimizing scatter and bathroom odors.' },
      { name: 'Himalaya Anxocare & Coat Omega Liquid Supplement (200 ml)', brand: 'Himalaya', subcategory: 'Supplements', price: 399, salePrice: 339, stockQuantity: 82, rating: 4.6, reviewCount: 108, sellerName: 'Paws & Pantry India', description: 'Daily omega-3 & omega-6 tonic supporting lush shiny coats and skin barrier resilience.' },
      { name: 'HappyTails Hypoallergenic Bamboo Grooming Wipes (80 Count)', brand: 'HappyTails', subcategory: 'Dry Bath & Wipes', price: 249, salePrice: 199, stockQuantity: 150, rating: 4.8, reviewCount: 288, sellerName: 'HappyTails Studio', description: 'Thick biodegradable wipes infused with aloe and chamomile for muddy paws after every walk.' },
    ],
  },
  {
    name: 'Pet Beds',
    slug: 'pet-beds',
    description: 'Orthopedic loungers, cozy caves, cooling mats, teepee tents, and scratch-friendly cat trees.',
    colorBg: '#FDF2E9',
    colorAccent: '#D97706',
    glyph: 'PB',
    subcategories: ['Beds', 'Mats', 'Tents', 'Blankets & Cushions', 'Personalised Bedding', 'Royal Snooze Bed', 'Cat Trees', 'Cat Beds'],
    products: [
      { name: 'PetWorld Royal Snooze Orthopedic Bolster Bed (Large)', brand: 'PetWorld', subcategory: 'Royal Snooze Bed', price: 3999, salePrice: 3299, stockQuantity: 24, rating: 4.9, reviewCount: 276, badge: 'Bestseller', sellerName: 'HappyTails Studio', description: 'Memory-foam mattress base with plush bolstered neck support and removable washable cover.' },
      { name: 'HappyTails Cloud Round Calming Cuddler Bed (Medium)', brand: 'HappyTails', subcategory: 'Beds', price: 2199, salePrice: 1799, stockQuantity: 42, rating: 4.8, reviewCount: 318, badge: 'Popular', sellerName: 'HappyTails Studio', description: 'Deep faux-fur donut nest offering soothing anxiety relief for curl-up sleepers.' },
      { name: 'Trixie Self-Cooling Gel Comfort Mat (70 x 50 cm)', brand: 'Trixie', subcategory: 'Mats', price: 1499, salePrice: 1199, stockQuantity: 58, rating: 4.7, reviewCount: 164, sellerName: 'HappyTails Studio', description: 'Pressure-activated non-toxic cooling mat that keeps pets refreshed during hot Indian summers.' },
      { name: 'HappyTails Canvas Boho Teepee Pet Tent', brand: 'HappyTails', subcategory: 'Tents', price: 2799, salePrice: 2299, stockQuantity: 19, rating: 4.8, reviewCount: 92, badge: 'New', sellerName: 'HappyTails Studio', description: 'Breathable cotton tent with natural pine poles and plush inner pillow creating a cozy hideaway.' },
      { name: 'WhiskerNest Multi-Level Sisal Cat Tree & Condo (120 cm)', brand: 'WhiskerNest', subcategory: 'Cat Trees', price: 5499, salePrice: 4499, stockQuantity: 14, rating: 4.9, reviewCount: 148, badge: 'Bestseller', sellerName: 'WhiskerNest Care', description: 'Tall sturdy cat tower with sisal scratching posts, cozy hideout cube, and sunlit top perch.' },
      { name: 'Meowsi Warm Knit Cat Cave Pod', brand: 'Meowsi', subcategory: 'Cat Beds', price: 1699, salePrice: 1399, stockQuantity: 36, rating: 4.8, reviewCount: 117, sellerName: 'WhiskerNest Care', description: 'Enclosed felt dome giving shy cats a quiet, draught-free retreat for deep afternoon naps.' },
      { name: 'HappyTails Reversible Fleece Pet Blanket (Large)', brand: 'HappyTails', subcategory: 'Blankets & Cushions', price: 899, salePrice: 699, stockQuantity: 85, rating: 4.7, reviewCount: 204, sellerName: 'HappyTails Studio', description: 'Machine-washable sherpa-and-flannel throw protecting sofas while keeping pets snug.' },
      { name: 'HappyTails Personalised Embroidered Lounger Cushion', brand: 'HappyTails', subcategory: 'Personalised Bedding', price: 2499, salePrice: 2099, stockQuantity: 28, rating: 4.9, reviewCount: 109, sellerName: 'HappyTails Studio', description: 'Custom-stitched pet name cushion crafted in durable spill-resistant woven linen.' },
      { name: 'Trixie Waterproof Outdoor Travel Sleeping Mat', brand: 'Trixie', subcategory: 'Mats', price: 1299, salePrice: 999, stockQuantity: 44, rating: 4.6, reviewCount: 83, sellerName: 'HappyTails Studio', description: 'Roll-up ripstop Oxford travel mat perfect for road trips, cafes, and camping weekends.' },
      { name: 'Meowsi Corrugated Lounge Cat Scratcher Sofa', brand: 'Meowsi', subcategory: 'Cat Trees', price: 799, salePrice: 629, stockQuantity: 64, rating: 4.7, reviewCount: 196, sellerName: 'WhiskerNest Care', description: 'Curved eco-friendly cardboard lounge satisfying scratching urges while doubling as a nap spot.' },
    ],
  },
  {
    name: 'Pet Clothing',
    slug: 'pet-clothing',
    description: 'Comfortable cotton tees, festive bandanas, cozy winter jackets, raincoats, and paw socks.',
    colorBg: '#FDECEF',
    colorAccent: '#D1436A',
    glyph: 'PC',
    subcategories: ['T-Shirts & Dresses', 'Bow Ties & Bandanas', 'Raincoats', 'Personalised', 'Sweatshirts', 'Sweaters', 'Jackets', 'Shoes & Socks', 'Winter Collection'],
    products: [
      { name: 'HappyTails Breathable Organic Cotton Summer Tee (Coral)', brand: 'HappyTails', subcategory: 'T-Shirts & Dresses', price: 699, salePrice: 549, stockQuantity: 74, rating: 4.8, reviewCount: 214, badge: 'Popular', sellerName: 'HappyTails Studio', description: 'Ultra-light stretch cotton shirt keeping short-haired pups cool and sun-protected.' },
      { name: 'HappyTails Marigold Festive Block-Print Bandana', brand: 'HappyTails', subcategory: 'Bow Ties & Bandanas', price: 399, salePrice: 299, stockQuantity: 112, rating: 4.9, reviewCount: 342, badge: 'Bestseller', sellerName: 'HappyTails Studio', description: 'Handcrafted cotton snap-on bandana adding effortless festive charm without slipping.' },
      { name: 'Trixie Waterproof Hooded Monsoon Raincoat (Yellow)', brand: 'Trixie', subcategory: 'Raincoats', price: 1499, salePrice: 1199, stockQuantity: 48, rating: 4.8, reviewCount: 186, sellerName: 'HappyTails Studio', description: 'Seam-sealed reflective raincoat with leash portal keeping walks dry during heavy rains.' },
      { name: 'HappyTails Fleece-Lined Winter Puffer Jacket (Olive)', brand: 'HappyTails', subcategory: 'Jackets', price: 1899, salePrice: 1549, stockQuantity: 36, rating: 4.9, reviewCount: 152, badge: "WINTER'26", sellerName: 'HappyTails Studio', description: 'Windproof quilted winter jacket with soft inner fleece and easy belly velcro closure.' },
      { name: 'HappyTails Mustard Hoodie Sweatshirt', brand: 'HappyTails', subcategory: 'Sweatshirts', price: 1099, salePrice: 879, stockQuantity: 54, rating: 4.7, reviewCount: 168, sellerName: 'HappyTails Studio', description: 'Cozy brushed-cotton pullover hoodie with ribbed cuffs and kangaroo pocket detail.' },
      { name: 'HappyTails Cable-Knit Woolen Sweater (Cream)', brand: 'HappyTails', subcategory: 'Sweaters', price: 1299, salePrice: 999, stockQuantity: 40, rating: 4.8, reviewCount: 129, badge: 'New', sellerName: 'HappyTails Studio', description: 'Classic warm knit turtleneck pullover stretching comfortably around broad chests.' },
      { name: 'Trixie Anti-Slip All-Weather Dog Boots (Set of 4)', brand: 'Trixie', subcategory: 'Shoes & Socks', price: 1199, salePrice: 949, stockQuantity: 62, rating: 4.6, reviewCount: 141, sellerName: 'HappyTails Studio', description: 'Rugged rubber-sole protective booties shielding delicate paws from hot asphalt and gravel.' },
      { name: 'HappyTails Personalised Name Printed Cotton Tee', brand: 'HappyTails', subcategory: 'Personalised', price: 899, salePrice: 749, stockQuantity: 58, rating: 4.9, reviewCount: 198, sellerName: 'HappyTails Studio', description: 'Custom-printed lightweight jersey tee celebrating your pet’s unique name.' },
      { name: 'HappyTails Velvet Tuxedo Bow Tie Collar Attachment', brand: 'HappyTails', subcategory: 'Bow Ties & Bandanas', price: 349, salePrice: 269, stockQuantity: 96, rating: 4.7, reviewCount: 164, sellerName: 'HappyTails Studio', description: 'Dapper velvet bow tie sliding smoothly onto any standard collar for birthdays and weddings.' },
      { name: 'HappyTails Soft Grip Indoor Paw Socks (Set of 4)', brand: 'HappyTails', subcategory: 'Shoes & Socks', price: 449, salePrice: 349, stockQuantity: 88, rating: 4.5, reviewCount: 97, sellerName: 'HappyTails Studio', description: 'Stretchy knitted socks with silicone paw pads preventing slips on smooth marble floors.' },
    ],
  },
  {
    name: 'Aquatic Supplies',
    slug: 'aquatic-supplies',
    description: 'Aquarium filtration, LED lighting, fish food flakes, water conditioners, and aquascape decor.',
    colorBg: '#EAF6FA',
    colorAccent: '#0E8FA8',
    glyph: 'AQ',
    subcategories: ['Fish Food', 'Filters & Pumps', 'Lighting', 'Water Care', 'Decor & Plants'],
    products: [
      { name: 'AquaBloom Spirulina Flake Tropical Fish Food (100 g)', brand: 'AquaBloom', subcategory: 'Fish Food', price: 349, salePrice: 289, stockQuantity: 92, rating: 4.8, reviewCount: 164, badge: 'Popular', sellerName: 'AquaBloom Supplies', description: 'Color-enhancing slow-sinking spirulina flakes keeping aquarium water crystal clear.' },
      { name: 'AquaBloom QuietHang External Cascade Filter (300 L/H)', brand: 'AquaBloom', subcategory: 'Filters & Pumps', price: 1299, salePrice: 1049, stockQuantity: 34, rating: 4.7, reviewCount: 118, badge: 'Bestseller', sellerName: 'AquaBloom Supplies', description: 'Whisper-quiet 3-stage biological, chemical, and mechanical filtration for planted tanks.' },
      { name: 'AquaBloom Full-Spectrum Clip LED Aquarium Light (18 W)', brand: 'AquaBloom', subcategory: 'Lighting', price: 1599, salePrice: 1299, stockQuantity: 28, rating: 4.8, reviewCount: 92, badge: 'New', sellerName: 'AquaBloom Supplies', description: 'Slim aluminum LED bar with day/night mode boosting live aquatic plant photosynthesis.' },
      { name: 'AquaBloom Instant Chlorine Neutralizer Conditioner (250 ml)', brand: 'AquaBloom', subcategory: 'Water Care', price: 299, salePrice: 249, stockQuantity: 115, rating: 4.9, reviewCount: 247, sellerName: 'AquaBloom Supplies', description: 'Makes tap water immediately safe by neutralizing chlorine, chloramine, and heavy metals.' },
      { name: 'AquaBloom Betta Bio-Gold Floating Pellets (30 g)', brand: 'AquaBloom', subcategory: 'Fish Food', price: 249, salePrice: 199, stockQuantity: 104, rating: 4.8, reviewCount: 189, sellerName: 'AquaBloom Supplies', description: 'Protein-rich micro pellets tailored specifically for vibrant Bettas and small gouramis.' },
      { name: 'AquaBloom Natural Driftwood Aquascape Centerpiece', brand: 'AquaBloom', subcategory: 'Decor & Plants', price: 699, salePrice: 549, stockQuantity: 26, rating: 4.7, reviewCount: 73, sellerName: 'AquaBloom Supplies', description: 'Pre-cured natural hardwood centerpiece ideal for attaching java fern and moss.' },
      { name: 'AquaBloom Automatic Submersible Tank Heater (100 W)', brand: 'AquaBloom', subcategory: 'Filters & Pumps', price: 899, salePrice: 729, stockQuantity: 40, rating: 4.6, reviewCount: 132, sellerName: 'AquaBloom Supplies', description: 'Precision thermostat heater maintaining stable temperatures for tropical species.' },
      { name: 'AquaBloom 5-in-1 Aquarium Water Test Strips (50 Strips)', brand: 'AquaBloom', subcategory: 'Water Care', price: 549, salePrice: 449, stockQuantity: 74, rating: 4.7, reviewCount: 156, sellerName: 'AquaBloom Supplies', description: 'Quick 30-second dip test checking pH, ammonia, nitrite, nitrate, and hardness.' },
      { name: 'AquaBloom Ceramic Bio-Filter Media Rings (500 g)', brand: 'AquaBloom', subcategory: 'Filters & Pumps', price: 399, salePrice: 319, stockQuantity: 86, rating: 4.8, reviewCount: 121, sellerName: 'AquaBloom Supplies', description: 'Porous ceramic rings colonizing beneficial bacteria for long-term balanced ecosystems.' },
      { name: 'AquaBloom Siphon Gravel Cleaner & Water Changer Kit', brand: 'AquaBloom', subcategory: 'Water Care', price: 499, salePrice: 399, stockQuantity: 65, rating: 4.7, reviewCount: 143, sellerName: 'AquaBloom Supplies', description: 'Easy hand-pump siphon vacuuming trapped debris cleanly during weekly water changes.' },
    ],
  },
  {
    name: 'Other Pet Products',
    slug: 'other-pet-products',
    description: 'Small-animal habitats, waste bags, storage containers, first-aid kits, and pet-home essentials.',
    colorBg: '#F9F3EC',
    colorAccent: '#8B4513',
    glyph: 'OP',
    subcategories: ['Small Animal Care', 'Storage', 'Safety & First Aid', 'Clean Up', 'Gift Cards'],
    products: [
      { name: 'Trixie Natural Timothy Hay for Rabbits & Guinea Pigs (1 kg)', brand: 'Trixie', subcategory: 'Small Animal Care', price: 549, salePrice: 449, stockQuantity: 68, rating: 4.8, reviewCount: 174, badge: 'Popular', sellerName: 'Paws & Pantry India', description: 'Sun-cured high-fiber hay supporting dental wear and healthy digestion in small herbivores.' },
      { name: 'Trixie No-Drip Small Animal Glass Water Bottle (250 ml)', brand: 'Trixie', subcategory: 'Small Animal Care', price: 349, salePrice: 289, stockQuantity: 82, rating: 4.7, reviewCount: 112, sellerName: 'HappyTails Studio', description: 'Chew-proof stainless spout bottle clipping neatly to rabbit, hamster, and guinea pig cages.' },
      { name: 'HappyTails Compostable Biodegradable Poop Bags (120 Count)', brand: 'HappyTails', subcategory: 'Clean Up', price: 399, salePrice: 319, stockQuantity: 180, rating: 4.9, reviewCount: 388, badge: 'Bestseller', sellerName: 'HappyTails Studio', description: 'Extra-thick leakproof lavender-scented rolls fitting every standard leash dispenser.' },
      { name: 'HappyTails Airtight Dry Pet Food Storage Bin (10 kg)', brand: 'HappyTails', subcategory: 'Storage', price: 1499, salePrice: 1249, stockQuantity: 36, rating: 4.8, reviewCount: 151, sellerName: 'HappyTails Studio', description: 'Silicone-sealed moisture-proof container with flip scoop preserving kibble crunch and aroma.' },
      { name: 'PetWorld Complete Home & Travel Pet First-Aid Kit', brand: 'PetWorld', subcategory: 'Safety & First Aid', price: 1299, salePrice: 1049, stockQuantity: 44, rating: 4.9, reviewCount: 126, badge: 'New', sellerName: 'Paws & Pantry India', description: '28-piece emergency kit including antiseptic wipes, vet-wrap bandages, tick twister, and gloves.' },
      { name: 'Trixie Silent Spinner Hamster Exercise Wheel (20 cm)', brand: 'Trixie', subcategory: 'Small Animal Care', price: 699, salePrice: 569, stockQuantity: 48, rating: 4.7, reviewCount: 94, sellerName: 'HappyTails Studio', description: 'Whisper-quiet ball-bearing solid surface wheel protecting tiny feet during nightly sprints.' },
      { name: 'HappyTails Car Seat Waterproof Back-Seat Hammock Cover', brand: 'HappyTails', subcategory: 'Safety & First Aid', price: 2299, salePrice: 1849, stockQuantity: 30, rating: 4.8, reviewCount: 205, sellerName: 'HappyTails Studio', description: 'Quilted scratch-proof rear seat shield with seatbelt anchor slits for safer car rides.' },
      { name: 'HappyTails Microfiber Quick-Dry Bath Towel (Extra Large)', brand: 'HappyTails', subcategory: 'Clean Up', price: 799, salePrice: 649, stockQuantity: 74, rating: 4.8, reviewCount: 162, sellerName: 'HappyTails Studio', description: 'Super-absorbent waffle microfiber towel soaking up 5x its weight right after bath time.' },
      { name: 'Trixie Paper Bedding Soft Nest Material (10 L)', brand: 'Trixie', subcategory: 'Small Animal Care', price: 499, salePrice: 399, stockQuantity: 58, rating: 4.7, reviewCount: 89, sellerName: 'Paws & Pantry India', description: 'Unscented dust-free recycled paper bedding absorbing moisture and odors safely.' },
      { name: 'PetWorld Digital Gift Card — Happy Tails Edition (₹1,000)', brand: 'PetWorld', subcategory: 'Gift Cards', price: 1000, stockQuantity: 999, rating: 5.0, reviewCount: 94, badge: 'GIFT CARDS', sellerName: 'HappyTails Studio', description: 'Instant digital gift card redeemable across pet food, toys, beds, and grooming essentials.' },
    ],
  },
];

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildProductSvg(cat: SeedCategory, product: SeedProduct): string {
  const shortBrand = escapeXml(product.brand.toUpperCase());
  const shortCat = escapeXml(cat.name.toUpperCase());
  const shortSub = escapeXml(product.subcategory);
  const words = product.name.split(' ');
  const line1 = escapeXml(words.slice(0, 3).join(' '));
  const line2 = escapeXml(words.slice(3, 6).join(' '));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${cat.colorBg}"/>
      <stop offset="100%" stop-color="#FFFFFF"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#1F1D1B" flood-opacity="0.10"/>
    </filter>
  </defs>
  <rect width="400" height="400" rx="32" fill="url(#bg)"/>
  <circle cx="330" cy="70" r="64" fill="${cat.colorAccent}" opacity="0.09"/>
  <circle cx="66" cy="340" r="82" fill="${cat.colorAccent}" opacity="0.07"/>
  <!-- Stylized product pack -->
  <g filter="url(#shadow)">
    <rect x="92" y="68" width="216" height="256" rx="28" fill="#FFFFFF" stroke="#EFE7E1" stroke-width="2"/>
    <rect x="92" y="68" width="216" height="62" rx="28" fill="${cat.colorAccent}"/>
    <rect x="92" y="102" width="216" height="28" fill="${cat.colorAccent}"/>
    <text x="200" y="107" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="800" letter-spacing="2" fill="#FFFFFF">${shortBrand}</text>
    <circle cx="200" cy="186" r="40" fill="${cat.colorBg}"/>
    <text x="200" y="196" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="900" fill="${cat.colorAccent}">${cat.glyph}</text>
    <text x="200" y="250" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="800" fill="#1F1D1B">${line1}</text>
    <text x="200" y="269" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="600" fill="#736B64">${line2}</text>
    <rect x="132" y="286" width="136" height="22" rx="11" fill="${cat.colorBg}"/>
    <text x="200" y="301" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="${cat.colorAccent}">${shortSub}</text>
  </g>
  <text x="200" y="362" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="1.5" fill="#736B64">${shortCat} • PETWORLD</text>
</svg>`;
}

async function seedCatalog(): Promise<void> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in apps/api/.env');
  }

  const imagesDir = resolve(process.cwd(), '../web/public/images/products');
  mkdirSync(imagesDir, { recursive: true });

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.info('[Seed] Connected to MongoDB');

  let totalCategories = 0;
  let totalProducts = 0;

  for (let idx = 0; idx < CATALOG.length; idx++) {
    const cat = CATALOG[idx];
    const categoryDoc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        $set: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          subcategories: cat.subcategories,
          displayOrder: idx + 1,
          isActive: true,
        },
      },
      { upsert: true, new: true },
    );
    totalCategories++;

    for (const prod of cat.products) {
      const productSlug = slugify(`${cat.slug}-${prod.name}`);
      const imagePath = `/images/products/${productSlug}.svg`;
      writeFileSync(
        resolve(imagesDir, `${productSlug}.svg`),
        buildProductSvg(cat, prod),
        'utf8',
      );

      await Product.findOneAndUpdate(
        { slug: productSlug },
        {
          $set: {
            sellerId: SELLER_ID_BY_NAME[prod.sellerName] ?? SELLERS.paws,
            sellerName: prod.sellerName,
            categoryId: categoryDoc._id,
            categoryName: cat.name,
            categorySlug: cat.slug,
            subcategory: prod.subcategory,
            name: prod.name,
            slug: productSlug,
            brand: prod.brand,
            description: prod.description,
            images: [imagePath],
            price: prod.price,
            salePrice: prod.salePrice,
            stockQuantity: prod.stockQuantity,
            rating: prod.rating,
            reviewCount: prod.reviewCount,
            badge: prod.badge,
            approvalStatus: 'APPROVED',
            isActive: true,
          },
        },
        { upsert: true, new: true },
      );
      totalProducts++;
    }
  }

  console.info(`[Seed] Upserted ${totalCategories} categories and ${totalProducts} products.`);
  await mongoose.disconnect();
}

seedCatalog()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  });
