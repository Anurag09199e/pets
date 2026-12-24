import { BrowserRouter, Route, Routes } from '@petworld/ui';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CategoriesPage, ShopPage } from './pages/ShopPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { AnimalsPage } from './pages/AnimalsPage';
import { AnimalDetailsPage } from './pages/AnimalDetailsPage';
import { AdoptionPage } from './pages/AdoptionPage';
import { AdoptionDetailsPage } from './pages/AdoptionDetailsPage';
import { AdoptionApplicationPage } from './pages/AdoptionApplicationPage';
import { ServiceDetailsPage, ServicesPage } from './pages/ServicesPage';
import {
  AuthPage,
  CartPage,
  CheckoutPage,
  MyAdoptionApplicationsPage,
  MyBookingsPage,
  MyOrdersPage,
  ProfilePage,
  SellerRegisterPage,
  WishlistPage,
} from './pages/AccountPages';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/animals" element={<AnimalsPage />} />
          <Route path="/animals/:id" element={<AnimalDetailsPage />} />
          <Route path="/adoption" element={<AdoptionPage />} />
          <Route path="/adoption/:id" element={<AdoptionDetailsPage />} />
          <Route path="/adoption/:id/apply" element={<AdoptionApplicationPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:id" element={<ServiceDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/my-orders" element={<MyOrdersPage />} />
          <Route
            path="/my-adoption-applications"
            element={<MyAdoptionApplicationsPage />}
          />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/seller-register" element={<SellerRegisterPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
