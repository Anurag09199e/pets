import { BrowserRouter, Route, Routes } from '@petworld/ui';
import { SellerLayout } from './components/SellerLayout';
import {
  SellerAddProductPage,
  SellerDashboardPage,
  SellerPlaceholderPage,
} from './pages/SellerPages';

export function App() {
  return (
    <BrowserRouter>
      <SellerLayout>
        <Routes>
          <Route path="/" element={<SellerDashboardPage />} />
          <Route path="/products" element={<SellerPlaceholderPage title="My Products" description="Manage your product catalog, pricing, and approval status." endpoint="/api/v1/products/mine" />} />
          <Route path="/products/new" element={<SellerAddProductPage mode="add" />} />
          <Route path="/products/:id/edit" element={<SellerAddProductPage mode="edit" />} />
          <Route path="/inventory" element={<SellerPlaceholderPage title="Inventory" description="Track stock levels and low-inventory alerts." endpoint="/api/v1/inventory" />} />
          <Route path="/animals" element={<SellerPlaceholderPage title="My Animal Listings" description="Submit compliant companion listings and check verification status." endpoint="/api/v1/animals/mine" isAnimal />} />
          <Route path="/orders" element={<SellerPlaceholderPage title="Orders" description="View and fulfill seller-specific sub-orders." endpoint="/api/v1/orders/seller" />} />
          <Route path="/delivery" element={<SellerPlaceholderPage title="Delivery" description="Update seller-managed shipments and tracking status." endpoint="/api/v1/delivery" />} />
          <Route path="/earnings" element={<SellerPlaceholderPage title="Earnings" description="Review revenue breakdown per fulfilled sub-order." endpoint="/api/v1/payouts/earnings" />} />
          <Route path="/commissions" element={<SellerPlaceholderPage title="Commissions" description="Transparent platform commission ledger." endpoint="/api/v1/commissions" />} />
          <Route path="/payouts" element={<SellerPlaceholderPage title="Payouts" description="Track settlement batches and bank transfers." endpoint="/api/v1/payouts" />} />
          <Route path="/profile" element={<SellerPlaceholderPage title="Store Profile" description="Manage storefront name, bio, pickup address, and contact info." endpoint="/api/v1/sellers/profile" />} />
          <Route path="/documents" element={<SellerPlaceholderPage title="Documents" description="Upload GST, shop license, and breeder registration documents." endpoint="/api/v1/sellers/documents" />} />
          <Route path="/settings" element={<SellerPlaceholderPage title="Settings" description="Notification and fulfillment preferences." endpoint="/api/v1/sellers/settings" />} />
          <Route path="*" element={<SellerDashboardPage />} />
        </Routes>
      </SellerLayout>
    </BrowserRouter>
  );
}
