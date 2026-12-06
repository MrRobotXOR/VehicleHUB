import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import MainLayout         from '@/layouts/MainLayout';
import DashboardLayout    from '@/layouts/DashboardLayout';
import ProtectedRoute     from '@/components/common/ProtectedRoute';
import ProtectedAdminRoute from '@/components/common/ProtectedAdminRoute';

/* Public pages */
import HomePage           from '@/pages/HomePage';
import BuyPage            from '@/pages/BuyPage';
import SellPage           from '@/pages/SellPage';
import RentPage           from '@/pages/RentPage';
import VehicleDetailPage  from '@/pages/VehicleDetailPage';
import AboutPage          from '@/pages/AboutPage';
import ContactPage        from '@/pages/ContactPage';

/* Auth pages */
import LoginPage          from '@/pages/LoginPage';
import RegisterPage       from '@/pages/RegisterPage';

/* Account page (uses MainLayout) */
import AccountPage        from '@/pages/AccountPage';

/* Dashboard pages (use DashboardLayout) */
import OverviewPage       from '@/pages/dashboard/OverviewPage';
import MyListingsPage     from '@/pages/dashboard/MyListingsPage';
import AddListingPage     from '@/pages/dashboard/AddListingPage';
import EditListingPage    from '@/pages/dashboard/EditListingPage';
import EnquiriesPage      from '@/pages/dashboard/EnquiriesPage';
import MyEnquiriesPage    from '@/pages/dashboard/MyEnquiriesPage';
import OwnerEnquiriesPage from '@/pages/dashboard/OwnerEnquiriesPage';
import RentalRequestsPage from '@/pages/dashboard/RentalRequestsPage';
import MyRentalRequestsPage from '@/pages/dashboard/MyRentalRequestsPage';
import AvailabilityCalendarPage from '@/pages/dashboard/AvailabilityCalendarPage';

/* Admin pages (use DashboardLayout) */
import AdminOverviewPage  from '@/pages/admin/AdminOverviewPage';
import PendingListingsPage  from '@/pages/admin/PendingListingsPage';
import ApprovedListingsPage  from '@/pages/admin/ApprovedListingsPage';
import AllListingsPage  from '@/pages/admin/AllListingsPage';
import UsersPage  from '@/pages/admin/UsersPage';
import ListingDetailsPage  from '@/pages/admin/ListingDetailsPage';
import SettingsPage  from '@/pages/admin/SettingsPage';
import AdminEnquiriesPage  from '@/pages/admin/EnquiriesPage';
import AdminEnquiryInboxPage  from '@/pages/admin/AdminEnquiryInboxPage';
import AdminEnquiryDetailPage  from '@/pages/admin/AdminEnquiryDetailPage';
import AdminRentalRequestsPage from '@/pages/admin/AdminRentalRequestsPage';

/* 404 */
import NotFoundPage       from '@/pages/NotFoundPage';

const router = createBrowserRouter([
  /* ── MainLayout routes ──────────────────────────────────────────────── */
  {
    element: <MainLayout />,
    children: [
      /* Public */
      { path: '/',             element: <HomePage />         },
      { path: '/buy',          element: <BuyPage />          },
      { path: '/sell',         element: <SellPage />         },
      { path: '/rent',         element: <RentPage />         },
      { path: '/vehicle/:id',  element: <VehicleDetailPage />},
      { path: '/about',        element: <AboutPage />        },
      { path: '/contact',      element: <ContactPage />      },

      /* Auth */
      { path: '/login',        element: <LoginPage />        },
      { path: '/register',     element: <RegisterPage />     },

      /* Protected profile page (uses main site chrome) */
      {
        path: '/account',
        element: (
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        ),
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },

  /* ── DashboardLayout routes ─────────────────────────────────────────── */
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true,                         element: <OverviewPage />    },
      { path: 'my-listings',                 element: <MyListingsPage />  },
      { path: 'add-listing',                 element: <AddListingPage />  },
      { path: 'edit-listing/:id',            element: <EditListingPage /> },
      { path: 'enquiries',                   element: <EnquiriesPage />   },
      { path: 'my-enquiries',                element: <MyEnquiriesPage /> },
      { path: 'owner-enquiries',             element: <OwnerEnquiriesPage /> },
      { path: 'rental-requests',             element: <RentalRequestsPage /> },
      { path: 'my-rental-requests',          element: <MyRentalRequestsPage /> },
      { path: 'availability-calendar',       element: <AvailabilityCalendarPage /> },
      
      /* Admin routes (protected by ProtectedAdminRoute component) */
      {
        path: 'admin',
        element: <ProtectedAdminRoute />,
        children: [
          { index: true,                       element: <AdminOverviewPage /> },
          { path: 'listings/pending',          element: <PendingListingsPage /> },
          { path: 'listings/approved',         element: <ApprovedListingsPage /> },
          { path: 'listings/all',              element: <AllListingsPage /> },
          { path: 'listings/:id',              element: <ListingDetailsPage /> },
          { path: 'users',                     element: <UsersPage /> },
          { path: 'enquiries/inbox',           element: <AdminEnquiryInboxPage /> },
          { path: 'enquiries/:id',             element: <AdminEnquiryDetailPage /> },
          { path: 'settings',                  element: <SettingsPage /> },
          { path: 'enquiries',                 element: <EnquiriesPage /> },
          { path: 'rental-requests',           element: <AdminRentalRequestsPage /> },
        ],
      },
    ],
  },
]);

const AppRouter = () => <RouterProvider router={router} />;

export default AppRouter;
