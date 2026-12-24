import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bone,
  Cat,
  ChevronRight,
  Dog,
  Droplets,
  Heart,
  Home,
  Package,
  PawPrint,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Utensils,
} from 'lucide-react';
import {
  AdoptionCard,
  AnimalCard,
  Button,
  CardSkeleton,
  EmptyState,
  Link,
  ProductCard,
  ServiceCard,
  StatusBadge,
  useNavigate,
} from '@petworld/ui';
import {
  EDITORIAL_ARTICLES,
  PARTNER_BRANDS,
  SERVICE_CATEGORIES,
} from '../data/storefront';
import { formatAge, petworldApi } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

// HUFT Signature full-width hero carousel slides
const HERO_SLIDES = [
  {
    badge: 'Everything For Your Pets',
    headline: 'Joyful Care,',
    accent: 'Happy Tails.',
    subline:
      'Shop wholesome nutrition, toys, cozy beds, grooming spas & verified companions from trusted Indian pet parents.',
    cta: 'Shop Dogs & Cats',
    to: '/shop',
    secondaryCta: 'Explore Adoption',
    secondaryTo: '/adoption',
    image: '/images/banner-training.jpg',
    bgClass: 'bg-[#FDECEF]',
    gradient: 'from-[#FFF4EC]/95 via-[#FDECEF]/85 to-transparent',
  },
  {
    badge: 'PetWorld Spa & Vet Care',
    headline: 'Gentle Grooming',
    accent: '& Trusted Vets.',
    subline:
      'Book certified groomers, baths, nail trims, and licensed veterinary consultations near you.',
    cta: 'Book Pet Spa',
    to: '/services/grooming',
    secondaryCta: 'Find a Vet',
    secondaryTo: '/services/veterinary',
    image: '/images/banner-vet.jpg',
    bgClass: 'bg-[#FFF3CC]',
    gradient: 'from-[#FFF8E1]/95 via-[#FFF3CC]/85 to-transparent',
  },
  {
    badge: 'Adopt Joy Programme',
    headline: 'Give a Rescue',
    accent: 'A Forever Home.',
    subline:
      'Completely separate from commercial sales. Apply directly through verified shelters with zero product checkout.',
    cta: 'Meet Rescue Pets',
    to: '/adoption',
    secondaryCta: 'Animal Compliance',
    secondaryTo: '/animals',
    image: '/images/banner-adopt.jpg',
    bgClass: 'bg-[#ECF7EF]',
    gradient: 'from-[#F3FBF5]/95 via-[#ECF7EF]/85 to-transparent',
  },
];

// HUFT Iconic circular category scroller
const CIRCULAR_CATEGORIES = [
  { label: 'Dog Food', to: '/shop?category=Dog+Food', bg: 'bg-[#FFF1E6]', icon: ShoppingBag },
  { label: 'Cat Food', to: '/shop?category=Cat+Food', bg: 'bg-[#EEF6FB]', icon: Cat },
  { label: 'Treats', to: '/shop?category=Pet+Toys', bg: 'bg-[#FDECEF]', icon: Bone },
  { label: 'Toys', to: '/shop?category=Pet+Toys', bg: 'bg-[#ECF7EF]', icon: PawPrint },
  { label: 'Walk Gear', to: '/shop?category=Pet+Accessories', bg: 'bg-[#FFF8DC]', icon: Dog },
  { label: 'Beds & Mats', to: '/shop?category=Pet+Beds', bg: 'bg-[#FFE8D9]', icon: Home },
  { label: 'Grooming', to: '/shop?category=Grooming+Products', bg: 'bg-[#F6EFF8]', icon: Scissors },
  { label: 'Bowls', to: '/shop?category=Pet+Accessories', bg: 'bg-[#F9F3EC]', icon: Utensils },
  { label: 'Carriers', to: '/shop?category=Pet+Accessories', bg: 'bg-[#EEF6FB]', icon: Package },
  { label: 'Small Pets', to: '/shop?category=Bird+Food', bg: 'bg-[#ECF7EF]', icon: Droplets },
] as const;

const SHOP_BY_PET = [
  {
    title: 'For Dogs',
    subtitle: 'Food, treats, harnesses, beds & toys',
    to: '/shop?category=Dog+Food',
    image: '/images/article-training.jpg',
    bg: 'bg-[#FFF1E6]',
  },
  {
    title: 'For Cats',
    subtitle: 'Gourmet meals, litter, scratchers & play',
    to: '/shop?category=Cat+Food',
    image: '/images/article-cat-sleep.jpg',
    bg: 'bg-[#FDECEF]',
  },
  {
    title: 'Small Animals & Birds',
    subtitle: 'Habitats, nutrition & everyday essentials',
    to: '/shop?category=Bird+Food',
    image: '/images/article-portion.jpg',
    bg: 'bg-[#FFF8DC]',
  },
] as const;

const SERVICE_ICONS = {
  veterinary: Stethoscope,
  grooming: Sparkles,
  boarding: Home,
  training: Award,
  walking: Dog,
  sitting: Heart,
} as const;

export function HomePage() {
  const navigate = useNavigate();
  const [heroIndex, setHeroIndex] = useState(0);
  const [emailInput, setEmailInput] = useState('');
  const [newsletterError, setNewsletterError] = useState('');

  const newsletterEmail = useAppStore((s) => s.newsletterEmail);
  const setNewsletterEmail = useAppStore((s) => s.setNewsletterEmail);
  const addToCart = useAppStore((s) => s.addToCart);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);

  const productsQuery = useQuery({
    queryKey: ['products', 'home'],
    queryFn: ({ signal }) => petworldApi.listProducts({ page: 1, limit: 8, sortBy: 'popular' }, signal),
  });

  const animalsQuery = useQuery({
    queryKey: ['animals', 'home'],
    queryFn: ({ signal }) => petworldApi.listAnimals({ page: 1, limit: 4 }, signal),
  });

  const adoptionQuery = useQuery({
    queryKey: ['adoption', 'home'],
    queryFn: ({ signal }) => petworldApi.listAdoptions({ page: 1, limit: 4 }, signal),
  });

  const slide = HERO_SLIDES[heroIndex];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterEmail(trimmed);
    setEmailInput('');
  };

  return (
    <div className="space-y-14 pb-16 pt-5 sm:space-y-16 sm:pt-7">
      {/* 1. HUFT FULL-WIDTH HERO CAROUSEL */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div
          className={`relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[28px] border border-pw-border shadow-[0_8px_32px_rgba(31,29,27,0.06)] sm:min-h-[450px] ${slide.bgClass}`}
        >
          <img
            src={slide.image}
            alt={slide.headline}
            className="absolute inset-0 h-full w-full object-cover object-right transition-opacity duration-500"
          />
          <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient}`} />

          <div className="relative z-10 flex max-w-xl flex-1 flex-col justify-center p-7 sm:p-12 lg:p-14">
            <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-pw-cyan shadow-xs">
              <PawPrint className="h-3.5 w-3.5" />
              {slide.badge}
            </span>
            <h1 className="text-4xl font-black tracking-tight text-pw-teal sm:text-5xl lg:text-[54px] lg:leading-[1.06]">
              {slide.headline}
              <br />
              <span className="text-pw-cyan">{slide.accent}</span>
            </h1>
            <p className="mt-4 max-w-md text-sm font-medium leading-relaxed text-[#4A423C] sm:text-base">
              {slide.subline}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={() => navigate(slide.to)}>
                {slide.cta}
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate(slide.secondaryTo)}
                className="bg-white/90"
              >
                {slide.secondaryCta}
              </Button>
            </div>
          </div>

          {/* Controls row */}
          <div className="relative z-10 flex items-center justify-between px-7 pb-6 sm:px-12">
            <div className="flex items-center gap-2">
              {HERO_SLIDES.map((item, idx) => (
                <button
                  key={item.headline}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setHeroIndex(idx)}
                  className={`h-2 cursor-pointer rounded-full transition-all ${
                    idx === heroIndex
                      ? 'w-8 bg-pw-cyan'
                      : 'w-2 bg-pw-teal/25 hover:bg-pw-teal/50'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() =>
                  setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                }
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-pw-border bg-white/90 text-pw-teal shadow-xs transition hover:border-pw-cyan hover:text-pw-cyan"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-pw-border bg-white/90 text-pw-teal shadow-xs transition hover:border-pw-cyan hover:text-pw-cyan"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HUFT ICONIC CIRCULAR CATEGORY SCROLLER */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-pw-teal sm:text-[28px]">
              Shop by <span className="text-pw-cyan">Category</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#736B64]">
              Handpicked essentials for happy, healthy tails every single day.
            </p>
          </div>
          <Link
            to="/categories"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-pw-cyan hover:underline"
          >
            View All <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="pw-no-scrollbar flex gap-4 overflow-x-auto pb-2 sm:gap-5 lg:grid lg:grid-cols-10 lg:overflow-visible">
          {CIRCULAR_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.label}
                to={cat.to}
                className="group flex w-[84px] shrink-0 flex-col items-center gap-2.5 text-center lg:w-auto"
              >
                <div
                  className={`flex h-20 w-20 items-center justify-center rounded-full border-2 border-transparent shadow-[0_4px_14px_rgba(31,29,27,0.06)] transition-all duration-200 group-hover:-translate-y-1 group-hover:border-pw-cyan group-hover:shadow-[0_10px_22px_rgba(241,98,34,0.16)] ${cat.bg}`}
                >
                  <Icon className="h-8 w-8 text-pw-teal transition-transform duration-200 group-hover:scale-110 group-hover:text-pw-cyan" strokeWidth={1.6} />
                </div>
                <span className="text-xs font-bold leading-tight text-pw-teal group-hover:text-pw-cyan">
                  {cat.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. SHOP BY PET (Dogs | Cats | Small Animals) */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight text-pw-teal sm:text-[28px]">
          Shop by <span className="text-pw-cyan">Pet</span>
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {SHOP_BY_PET.map((pet) => (
            <Link
              key={pet.title}
              to={pet.to}
              className={`group overflow-hidden rounded-[24px] border border-pw-border shadow-[0_4px_16px_rgba(31,29,27,0.04)] transition-all hover:-translate-y-1 hover:border-pw-sky hover:shadow-[0_14px_30px_rgba(241,98,34,0.12)] ${pet.bg}`}
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={pet.image}
                  alt={pet.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-3 p-5">
                <div>
                  <h3 className="text-lg font-extrabold text-pw-teal group-hover:text-pw-cyan">
                    {pet.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#736B64]">{pet.subtitle}</p>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-pw-cyan shadow-xs transition group-hover:bg-pw-cyan group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. POPULAR PET PRODUCTS (LIVE API) */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <StatusBadge tone="info" className="mb-2">
              100+ Products Live
            </StatusBadge>
            <h2 className="text-2xl font-extrabold tracking-tight text-pw-teal sm:text-[28px]">
              Bestsellers &amp; <span className="text-pw-cyan">Trending</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#736B64]">
              Top-rated picks across all 10 categories, served live from MongoDB Atlas.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-pw-cyan hover:underline"
          >
            View All Products <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {productsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(productsQuery.data?.data?.items ?? []).map((product) => (
              <ProductCard
                key={product._id}
                title={product.name}
                imageUrl={product.images[0] ?? ''}
                price={product.salePrice ?? product.price}
                originalPrice={product.salePrice ? product.price : undefined}
                sellerName={product.sellerName}
                rating={product.rating}
                reviewCount={product.reviewCount}
                badge={product.badge}
                inStock={product.stockQuantity > 0}
                isWishlisted={wishlistIds.includes(product._id)}
                onToggleWishlist={() => toggleWishlist(product._id)}
                onAddToCart={() =>
                  addToCart({
                    id: product._id,
                    title: product.name,
                    price: product.salePrice ?? product.price,
                    sellerName: product.sellerName,
                    imageUrl: product.images[0],
                  })
                }
                onClick={() => navigate(`/products/${product.slug}`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. VERIFIED ANIMAL MARKETPLACE (LIVE API) */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <StatusBadge tone="verified" className="mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Compliance Verified
            </StatusBadge>
            <h2 className="text-2xl font-extrabold tracking-tight text-pw-teal sm:text-[28px]">
              Verified <span className="text-pw-cyan">Animal Listings</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#736B64]">
              Commercial listings require breeder registration, vet certificates &amp; wildlife clearance.
            </p>
          </div>
          <Link
            to="/animals"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-pw-cyan hover:underline"
          >
            View All <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {animalsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : animalsQuery.isError ? (
          <EmptyState
            icon={<ShieldCheck className="h-6 w-6 text-rose-500" />}
            iconBg="bg-rose-50"
            title="Could not reach animal listings API"
            description="Check that the PetWorld API is running and MongoDB Atlas Network Access allows this IP."
            action={
              <Button variant="outline" onClick={() => animalsQuery.refetch()}>
                Retry
              </Button>
            }
          />
        ) : (animalsQuery.data?.data?.items.length ?? 0) === 0 ? (
          <EmptyState
            icon={<ShieldCheck className="h-7 w-7 text-pw-cyan" />}
            iconBg="bg-[#FFF1E6]"
            title="No verified commercial listings published yet"
            description="Listings only go live after passing breeder registration, wildlife protection, veterinary document, and welfare transport verification."
            action={
              <div className="flex flex-wrap justify-center gap-2.5">
                <Button onClick={() => navigate('/animals')}>
                  View Compliance Rules
                </Button>
                <Button variant="outline" onClick={() => navigate('/seller-register')}>
                  Register as Verified Seller
                </Button>
              </div>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {animalsQuery.data!.data!.items.map((animal) => (
              <AnimalCard
                key={animal._id}
                title={animal.title}
                species={animal.species}
                breed={animal.breed}
                ageLabel={formatAge(animal.ageMonths)}
                gender={animal.gender}
                location={`${animal.location.city}, ${animal.location.state}`}
                imageUrl={animal.photos[0]?.url}
                price={animal.price}
                verified={animal.compliance.complianceCheckStatus === 'APPROVED'}
                onClick={() => navigate(`/animals/${animal._id}`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. PETWORLD SPA & VET CARE BANNER (HUFT Spa inspired) */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="relative flex min-h-[220px] overflow-hidden rounded-[24px] border border-pw-border bg-[#FFF1E6]">
            <img
              src="/images/banner-grooming.jpg"
              alt="Happy dog ready for PetWorld Spa"
              className="absolute inset-0 h-full w-full object-cover object-left opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#FFF1E6] via-[#FFF1E6]/85 to-transparent" />
            <div className="relative z-10 ml-auto flex max-w-[270px] flex-col justify-center p-6 sm:p-8">
              <span className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-pw-cyan">
                PetWorld Spa
              </span>
              <h3 className="text-2xl font-black leading-tight text-pw-teal">
                Spa Days Made Extra Cozy
              </h3>
              <p className="mt-1.5 text-xs text-[#5B524B]">
                Certified groomers for baths, breed cuts, paw &amp; coat care.
              </p>
              <div className="mt-4">
                <Button size="sm" onClick={() => navigate('/services/grooming')}>
                  Book Spa <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>

          <div className="relative flex min-h-[220px] overflow-hidden rounded-[24px] border border-pw-border bg-[#FFF8DC]">
            <img
              src="/images/banner-vet.jpg"
              alt="Friendly veterinarian examining a puppy"
              className="absolute inset-0 h-full w-full object-cover object-left opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#FFF8DC] via-[#FFF8DC]/85 to-transparent" />
            <div className="relative z-10 ml-auto flex max-w-[270px] flex-col justify-center p-6 sm:p-8">
              <span className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                Expert Nutrition &amp; Care
              </span>
              <h3 className="text-2xl font-black leading-tight text-pw-teal">
                Trusted Vets Near You
              </h3>
              <p className="mt-1.5 text-xs text-[#5B524B]">
                Vaccinations, checkups, and caring veterinary advice.
              </p>
              <div className="mt-4">
                <Button size="sm" onClick={() => navigate('/services/veterinary')}>
                  Find a Vet <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ADOPT JOY — SEPARATE RESCUE ADOPTION (LIVE API) */}
      <section className="bg-[#F4FAF6] py-12">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <StatusBadge tone="success" className="mb-2">
                <Heart className="h-3 w-3 fill-[#1F7A4D] text-[#1F7A4D]" />
                Adopt Joy — Zero Commercial Fees
              </StatusBadge>
              <h2 className="text-2xl font-extrabold tracking-tight text-pw-teal sm:text-[28px]">
                Pets Waiting for <span className="text-[#1F7A4D]">Love</span>
              </h2>
              <p className="mt-0.5 text-xs text-[#5B524B]">
                Separate rescue &amp; shelter programme with dual shelter and admin verification.
              </p>
            </div>
            <Link
              to="/adoption"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1F7A4D] hover:underline"
            >
              View All Adoptions <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {adoptionQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : (adoptionQuery.data?.data?.items.length ?? 0) === 0 ? (
            <EmptyState
              icon={<Heart className="h-7 w-7 text-[#1F7A4D]" />}
              iconBg="bg-[#E1F3E6]"
              title="No rescue pets listed for adoption right now"
              description="Registered shelters can submit animals for loving forever homes. Every adoption goes through application review—never a product checkout."
              action={
                <Button
                  className="bg-[#1F7A4D] hover:bg-[#17613d]"
                  onClick={() => navigate('/adoption')}
                >
                  Open Adoption Portal
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {adoptionQuery.data!.data!.items.map((pet) => (
                <AdoptionCard
                  key={pet._id}
                  name={pet.name}
                  species={pet.species}
                  breed={pet.breed}
                  ageLabel={formatAge(pet.ageMonths)}
                  gender={pet.gender}
                  size={pet.size}
                  location={`${pet.location.city}, ${pet.location.state}`}
                  imageUrl={pet.photos[0]?.url}
                  isVaccinated={pet.medicalInfo.isVaccinated}
                  isNeutered={pet.medicalInfo.isNeutered}
                  onClick={() => navigate(`/adoption/${pet._id}`)}
                  onApply={() => navigate(`/adoption/${pet._id}/apply`)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. PET SERVICES */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold tracking-tight text-pw-teal sm:text-[28px]">
            All Pet <span className="text-pw-cyan">Services</span>
          </h2>
          <Link
            to="/services"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-pw-cyan hover:underline"
          >
            View All <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CATEGORIES.map((service) => {
            const Icon = SERVICE_ICONS[service.id];
            return (
              <ServiceCard
                key={service.id}
                title={service.title}
                description={service.description}
                bgClass={service.bgClass}
                badge={service.badge}
                icon={<Icon className="h-5 w-5" />}
                ctaLabel="Explore providers"
                onClick={() => navigate(`/services/${service.id}`)}
              />
            );
          })}
        </div>
      </section>

      {/* 8. POPULAR BRANDS */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight text-pw-teal sm:text-[28px]">
          Top <span className="text-pw-cyan">Brands</span>
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {PARTNER_BRANDS.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => navigate(`/shop?search=${encodeURIComponent(brand)}`)}
              className="flex h-16 cursor-pointer items-center justify-center rounded-2xl border border-pw-border bg-white px-3 text-sm font-extrabold tracking-tight text-pw-teal shadow-[0_2px_8px_rgba(31,29,27,0.03)] transition hover:-translate-y-0.5 hover:border-pw-cyan hover:text-pw-cyan"
            >
              {brand}
            </button>
          ))}
        </div>
      </section>

      {/* 9. PETWORLD HUB — ARTICLES */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-pw-teal sm:text-[28px]">
              PetWorld <span className="text-pw-cyan">Hub</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#736B64]">
              Helpful guides, training tips, and nutrition advice for pet parents.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {EDITORIAL_ARTICLES.map((article) => (
            <article
              key={article.id}
              className="group overflow-hidden rounded-2xl border border-pw-border bg-white shadow-[0_2px_12px_rgba(31,29,27,0.04)] transition-all hover:-translate-y-0.5 hover:border-pw-sky hover:shadow-[0_12px_28px_rgba(241,98,34,0.1)]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-pw-app">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="mb-2 flex items-center gap-2">
                  <StatusBadge tone="verified">{article.category}</StatusBadge>
                  <span className="text-[11px] font-medium text-[#736B64]">
                    {article.readTime}
                  </span>
                </div>
                <h3 className="text-[15px] font-bold leading-snug text-pw-teal group-hover:text-pw-cyan">
                  {article.title}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 10. WARM PEACH NEWSLETTER */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[26px] border border-[#FBCFA5]/70 bg-gradient-to-r from-[#FFF1E6] via-[#FFE5D0] to-[#FBCFA5]/60 p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-lg">
              <h2 className="text-2xl font-black tracking-tight text-pw-teal sm:text-3xl">
                Join the <span className="text-pw-cyan">PetWorld Pack!</span>
              </h2>
              <p className="mt-1.5 text-sm text-[#5B524B]">
                Get care guides, adoption alerts, and exclusive pet parent offers.
              </p>
            </div>
            <div className="w-full max-w-md">
              {newsletterEmail ? (
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-pw-teal shadow-xs">
                  Subscribed as {newsletterEmail}
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-full sm:bg-white sm:p-1.5 sm:shadow-sm"
                >
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter your email address"
                    className="h-10 flex-1 rounded-full bg-white px-4 text-sm text-pw-teal placeholder:text-[#9C9289] focus:outline-none sm:h-9"
                  />
                  <Button type="submit" size="sm" className="h-10 px-6 sm:h-9">
                    Subscribe
                  </Button>
                </form>
              )}
              {newsletterError ? (
                <p className="mt-2 text-xs font-bold text-rose-700">
                  {newsletterError}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
