import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { createApiClient } from '@petworld/api-client';
import type { PaginatedData, ProductItem } from '@petworld/types';

type TabKey = 'home' | 'shop' | 'animals' | 'adoption' | 'services' | 'profile';

interface SimpleAnimal {
  _id: string;
  title: string;
  species: string;
  breed: string;
  price: number;
  location: { city: string; state: string };
}

interface SimpleAdoption {
  _id: string;
  name: string;
  species: string;
  breed: string;
  size: string;
  location: { city: string; state: string };
}

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';
const apiClient = createApiClient({ baseUrl: API_BASE_URL });

// HUFT circular category chips
const CATEGORY_CIRCLES = [
  { label: 'Dog Food', bg: 'bg-[#FFF1E6]' },
  { label: 'Cat Food', bg: 'bg-[#EEF6FB]' },
  { label: 'Treats', bg: 'bg-[#FDECEF]' },
  { label: 'Beds', bg: 'bg-[#FFF8DC]' },
  { label: 'Toys', bg: 'bg-[#ECF7EF]' },
  { label: 'Spa Care', bg: 'bg-[#F6EFF8]' },
];

const SERVICES = [
  { title: 'PetWorld Spa', desc: 'Baths, trims & coat care', bg: 'bg-[#FFF1E6]' },
  { title: 'Veterinary Care', desc: 'Licensed vets near you', bg: 'bg-[#FFF8DC]' },
  { title: 'Boarding & Sitting', desc: 'Safe stays with updates', bg: 'bg-[#ECF7EF]' },
  { title: 'Training & Walking', desc: 'Certified positive trainers', bg: 'bg-[#FDECEF]' },
];

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'home', label: 'Home' },
  { key: 'shop', label: 'Shop' },
  { key: 'animals', label: 'Pets' },
  { key: 'adoption', label: 'Adopt' },
  { key: 'services', label: 'Spa' },
  { key: 'profile', label: 'Profile' },
];

export function App() {
  const [tab, setTab] = useState<TabKey>('home');
  const [animals, setAnimals] = useState<SimpleAnimal[]>([]);
  const [adoptions, setAdoptions] = useState<SimpleAdoption[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (tab !== 'animals' && tab !== 'adoption' && tab !== 'home' && tab !== 'shop') return;

    setLoading(true);
    setApiError(null);
    Promise.all([
      apiClient.request<PaginatedData<SimpleAnimal>>('/animals?limit=6'),
      apiClient.request<PaginatedData<SimpleAdoption>>('/adoption?limit=6'),
      apiClient.request<PaginatedData<ProductItem>>('/products?limit=20&sortBy=popular'),
    ])
      .then(([aRes, adRes, pRes]) => {
        if (!active) return;
        setAnimals(aRes.data?.items ?? []);
        setAdoptions(adRes.data?.items ?? []);
        setProducts(pRes.data?.items ?? []);
      })
      .catch((err) => {
        if (!active) return;
        setApiError(err instanceof Error ? err.message : 'Network error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tab]);

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-white">
        <StatusBar style="dark" />

        {/* HUFT Orange Top Announcement Bar */}
        <View className="bg-pw-cyan px-4 py-1.5">
          <Text className="text-center text-[11px] font-bold text-white">
            Free Delivery above ₹699  •  Verified Pets &amp; Adoption
          </Text>
        </View>

        {/* Clean White Header */}
        <View className="flex-row items-center justify-between border-b border-pw-border bg-white px-4 py-3">
          <View className="flex-row items-center gap-2">
            <View className="h-8 w-8 items-center justify-center rounded-2xl bg-pw-cyan">
              <Text className="text-sm font-extrabold text-white">P</Text>
            </View>
            <Text className="text-xl font-extrabold tracking-tight text-pw-teal">
              Pet<Text className="text-pw-cyan">World</Text>
            </Text>
          </View>
          <View className="rounded-full border border-[#FBCFA5] bg-[#FFF2E8] px-3 py-1">
            <Text className="text-[11px] font-bold text-[#C94B14]">
              Marketplace
            </Text>
          </View>
        </View>

        <ScrollView className="flex-1 bg-pw-app" contentContainerClassName="p-4 pb-8 gap-5">
          {tab === 'home' ? (
            <>
              {/* Warm HUFT-style Hero Banner */}
              <View className="overflow-hidden rounded-3xl border border-pw-border bg-[#FFF8DC] p-5">
                <Image
                  source={require('../assets/banner-vet.jpg')}
                  className="absolute inset-0 h-full w-full opacity-85"
                  resizeMode="cover"
                />
                <View className="max-w-[74%] rounded-2xl bg-[#FFF8DC]/92 p-4">
                  <Text className="text-[10px] font-extrabold uppercase tracking-wider text-pw-cyan">
                    Everything For Pets
                  </Text>
                  <Text className="mt-1 text-2xl font-extrabold leading-tight text-pw-teal">
                    Joyful Care, Happy Tails.
                  </Text>
                  <Text className="mt-1 text-xs text-[#5B524B]">
                    Essentials, PetWorld Spa, verified pets &amp; rescue adoption.
                  </Text>
                  <Pressable
                    onPress={() => setTab('shop')}
                    className="mt-3 self-start rounded-full bg-pw-cyan px-4 py-2"
                  >
                    <Text className="text-xs font-bold text-white">Shop Now →</Text>
                  </Pressable>
                </View>
              </View>

              {/* Iconic HUFT Circular Category Row */}
              <View className="gap-3">
                <Text className="text-lg font-extrabold text-pw-teal">
                  Shop by <Text className="text-pw-cyan">Category</Text>
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerClassName="gap-3"
                >
                  {CATEGORY_CIRCLES.map((cat) => (
                    <Pressable
                      key={cat.label}
                      onPress={() => setTab('shop')}
                      className="items-center gap-1.5"
                    >
                      <View
                        className={`h-16 w-16 items-center justify-center rounded-full border border-pw-border ${cat.bg}`}
                      >
                        <Text className="text-base font-extrabold text-pw-teal">
                          {cat.label.slice(0, 1)}
                        </Text>
                      </View>
                      <Text className="text-[11px] font-bold text-pw-teal">
                        {cat.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {/* Shop by Pet Split Cards */}
              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => setTab('adoption')}
                  className="flex-1 overflow-hidden rounded-2xl border border-[#CBE8D3] bg-[#ECF7EF] p-4"
                >
                  <Text className="text-[10px] font-extrabold uppercase text-[#1F7A4D]">
                    Adopt Joy
                  </Text>
                  <Text className="mt-1 text-sm font-extrabold text-pw-teal">
                    Rescue Pets
                  </Text>
                  <Text className="mt-1 text-[11px] text-[#5B524B]">
                    Zero checkout fees.
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setTab('services')}
                  className="flex-1 overflow-hidden rounded-2xl border border-[#FBCFA5] bg-[#FFF1E6] p-4"
                >
                  <Text className="text-[10px] font-extrabold uppercase text-pw-cyan">
                    PetWorld Spa
                  </Text>
                  <Text className="mt-1 text-sm font-extrabold text-pw-teal">
                    Groom &amp; Vet
                  </Text>
                  <Text className="mt-1 text-[11px] text-[#5B524B]">
                    Certified local pros.
                  </Text>
                </Pressable>
              </View>

              {/* Verified Animals Teaser */}
              <Pressable
                onPress={() => setTab('animals')}
                className="rounded-2xl border border-pw-border bg-white p-4"
              >
                <Text className="text-xs font-extrabold uppercase tracking-wider text-pw-cyan">
                  Compliance Verified
                </Text>
                <Text className="mt-1 text-base font-extrabold text-pw-teal">
                  Animal Marketplace
                </Text>
                <Text className="mt-0.5 text-xs text-[#736B64]">
                  {animals.length === 0
                    ? 'Tap to browse verified commercial listings & rules.'
                    : `${animals.length} verified companion listing(s) live.`}
                </Text>
              </Pressable>
            </>
          ) : null}

          {tab === 'shop' ? (
            <View className="gap-3">
              <Text className="text-xl font-extrabold text-pw-teal">
                Shop Pet Essentials
              </Text>
              <Text className="text-xs text-[#736B64]">
                Live catalog from /api/v1/products (100 products across 10 categories).
              </Text>
              {loading ? (
                <ActivityIndicator color="#F16222" />
              ) : apiError ? (
                <View className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                  <Text className="text-xs font-semibold text-rose-700">{apiError}</Text>
                </View>
              ) : (
                products.map((p) => (
                  <View
                    key={p._id}
                    className="rounded-2xl border border-pw-border bg-white p-4"
                  >
                    <Text className="text-[10px] font-extrabold uppercase text-pw-cyan">
                      {p.categoryName} · {p.brand}
                    </Text>
                    <Text className="mt-0.5 text-sm font-bold text-pw-teal">
                      {p.name}
                    </Text>
                    <Text className="mt-1.5 text-base font-extrabold text-pw-cyan">
                      ₹{(p.salePrice ?? p.price).toLocaleString('en-IN')}
                    </Text>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {tab === 'animals' ? (
            <View className="gap-3">
              <Text className="text-xl font-extrabold text-pw-teal">
                Verified Animal Marketplace
              </Text>
              <Text className="text-xs text-[#736B64]">
                Live data from /api/v1/animals (admin compliance verified only).
              </Text>
              {loading ? (
                <ActivityIndicator color="#F16222" />
              ) : apiError ? (
                <View className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                  <Text className="text-xs font-semibold text-rose-700">
                    {apiError}
                  </Text>
                </View>
              ) : animals.length === 0 ? (
                <View className="rounded-2xl border border-pw-border bg-white p-5">
                  <Text className="text-sm font-bold text-pw-teal">
                    No verified listings yet
                  </Text>
                  <Text className="mt-1 text-xs text-[#736B64]">
                    Listings appear here only after passing wildlife, breeder,
                    and vet document verification.
                  </Text>
                </View>
              ) : (
                animals.map((a) => (
                  <View
                    key={a._id}
                    className="rounded-2xl border border-pw-border bg-white p-4"
                  >
                    <Text className="text-sm font-bold text-pw-teal">{a.title}</Text>
                    <Text className="mt-0.5 text-xs text-[#736B64]">
                      {a.species} · {a.breed} · {a.location.city}
                    </Text>
                    <Text className="mt-2 text-base font-extrabold text-pw-cyan">
                      ₹{a.price.toLocaleString('en-IN')}
                    </Text>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {tab === 'adoption' ? (
            <View className="gap-3">
              <Text className="text-xl font-extrabold text-pw-teal">
                Adopt Joy — Rescue Pets
              </Text>
              <Text className="text-xs text-[#736B64]">
                Separate shelter rescue flow from /api/v1/adoption. No checkout.
              </Text>
              {loading ? (
                <ActivityIndicator color="#1F7A4D" />
              ) : adoptions.length === 0 ? (
                <View className="rounded-2xl border border-[#CBE8D3] bg-[#ECF7EF] p-5">
                  <Text className="text-sm font-bold text-pw-teal">
                    No rescue pets listed yet
                  </Text>
                  <Text className="mt-1 text-xs text-[#5B524B]">
                    Approved shelter pets will appear here for adoption applications.
                  </Text>
                </View>
              ) : (
                adoptions.map((p) => (
                  <View
                    key={p._id}
                    className="rounded-2xl border border-pw-border bg-white p-4"
                  >
                    <Text className="text-sm font-bold text-pw-teal">{p.name}</Text>
                    <Text className="mt-0.5 text-xs text-[#736B64]">
                      {p.breed} · {p.size} · {p.location.city}
                    </Text>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {tab === 'services' ? (
            <View className="gap-3">
              <Text className="text-xl font-extrabold text-pw-teal">
                PetWorld Spa &amp; Care
              </Text>
              {SERVICES.map((svc) => (
                <View
                  key={svc.title}
                  className={`rounded-2xl border border-pw-border p-4 ${svc.bg}`}
                >
                  <Text className="text-sm font-bold text-pw-teal">{svc.title}</Text>
                  <Text className="mt-0.5 text-xs text-[#5B524B]">{svc.desc}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {tab === 'profile' ? (
            <View className="gap-3">
              <Text className="text-xl font-extrabold text-pw-teal">
                My Account
              </Text>
              {[
                'My Orders',
                'My Adoption Applications',
                'My Spa & Vet Bookings',
                'Saved Addresses & GPS',
                'Push Notifications',
              ].map((label) => (
                <View
                  key={label}
                  className="rounded-2xl border border-pw-border bg-white p-4"
                >
                  <Text className="text-sm font-semibold text-pw-teal">{label}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </ScrollView>

        {/* Bottom Navigation Bar */}
        <View className="flex-row border-t border-pw-border bg-white px-2 py-2">
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTab(t.key)}
                className={`flex-1 items-center rounded-xl py-1.5 ${
                  active ? 'bg-pw-cyan' : ''
                }`}
              >
                <Text
                  className={`text-[11px] font-bold ${
                    active ? 'text-white' : 'text-[#736B64]'
                  }`}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
