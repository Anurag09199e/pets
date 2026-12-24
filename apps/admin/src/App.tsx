import { BrowserRouter, Route, Routes } from '@petworld/ui';
import { AdminLayout } from './components/AdminLayout';
import {
  AdminAdoptionsPage,
  AdminAnimalsPage,
  AdminCategoriesPage,
  AdminModulePlaceholder,
  AdminProductsPage,
  OverviewPage,
} from './pages/AdminPages';

export function App() {
  return (
    <BrowserRouter>
      <AdminLayout>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/users" element={<AdminModulePlaceholder title="Users" description="Manage customers, accounts, and roles." endpoint="/api/v1/users" />} />
          <Route path="/sellers" element={<AdminModulePlaceholder title="Sellers" description="Approve, reject, verify documents, or suspend vendors." endpoint="/api/v1/sellers" />} />
          <Route path="/products" element={<AdminProductsPage />} />
          <Route path="/categories" element={<AdminCategoriesPage />} />
          <Route path="/animals" element={<AdminAnimalsPage />} />
          <Route path="/adoptions" element={<AdminAdoptionsPage />} />
          <Route path="/adoption-applications" element={<AdminModulePlaceholder title="Adoption Applications" description="Verify applicants and co-approve shelter adoptions." endpoint="/api/v1/adoption/admin/applications" />} />
          <Route path="/service-providers" element={<AdminModulePlaceholder title="Service Providers" description="Approve vets, groomers, trainers, walkers, and sitters." endpoint="/api/v1/services" />} />
          <Route path="/bookings" element={<AdminModulePlaceholder title="Bookings" description="Track pet service appointment bookings and statuses." endpoint="/api/v1/bookings" />} />
          <Route path="/orders" element={<AdminModulePlaceholder title="Orders" description="Monitor parent orders and seller-specific sub-orders." endpoint="/api/v1/orders" />} />
          <Route path="/payments" element={<AdminModulePlaceholder title="Payments" description="Verify payment captures, webhooks, and refunds." endpoint="/api/v1/payments" />} />
          <Route path="/commissions" element={<AdminModulePlaceholder title="Commissions" description="Configure platform fees and view commission ledger." endpoint="/api/v1/commissions" />} />
          <Route path="/payouts" element={<AdminModulePlaceholder title="Payouts" description="Approve and track seller payout settlements." endpoint="/api/v1/payouts" />} />
          <Route path="/delivery" element={<AdminModulePlaceholder title="Delivery Management" description="Manage PetWorld-managed & seller-managed deliveries." endpoint="/api/v1/delivery" />} />
          <Route path="/reviews" element={<AdminModulePlaceholder title="Reviews" description="Moderate customer product and service reviews." endpoint="/api/v1/reviews" />} />
          <Route path="/coupons" element={<AdminModulePlaceholder title="Coupons" description="Create and manage promotional discount codes." endpoint="/api/v1/coupons" />} />
          <Route path="/banners" element={<AdminModulePlaceholder title="Banners" description="Manage hero slides and promotional storefront banners." endpoint="/api/v1/banners" />} />
          <Route path="/support-tickets" element={<AdminModulePlaceholder title="Support Tickets" description="Resolve customer complaints and compliance reports." endpoint="/api/v1/support-tickets" />} />
          <Route path="/reports" element={<AdminModulePlaceholder title="Reports & Analytics" description="Revenue, orders, commissions, and welfare metrics." endpoint="/api/v1/reports" />} />
          <Route path="/settings" element={<AdminModulePlaceholder title="Settings" description="Platform configuration, security, and legal policies." endpoint="/api/v1/settings" />} />
          <Route path="*" element={<OverviewPage />} />
        </Routes>
      </AdminLayout>
    </BrowserRouter>
  );
}
