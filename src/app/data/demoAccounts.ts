export type DemoRole = 'customer' | 'owner' | 'admin';

export interface DemoAccount {
  role: DemoRole;
  label: string;
  badge: string;
  email: string;
  password: string;
  redirectTo: string;
  description: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: 'customer',
    label: 'Customer Dashboard',
    badge: 'Rider',
    email: 'customer.demo@ridenest.app',
    password: 'DemoUser@123',
    redirectTo: '/dashboard/customer',
    description: 'Bookings, active rentals, receipts & reviews',
  },
  {
    role: 'owner',
    label: 'Vehicle Owner Dashboard',
    badge: 'Host',
    email: 'owner.demo@ridenest.app',
    password: 'DemoOwner@123',
    redirectTo: '/dashboard/owner',
    description: 'Fleet listings, earnings, payouts & trip requests',
  },
  {
    role: 'admin',
    label: 'Admin Dashboard',
    badge: 'Admin',
    email: 'admin.demo@ridenest.app',
    password: 'DemoAdmin@123',
    redirectTo: '/dashboard/admin',
    description: 'Platform analytics, KYC approvals & disputes',
  },
];