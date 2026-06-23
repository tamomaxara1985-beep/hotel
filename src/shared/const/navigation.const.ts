export type SidebarNavItem = {
  href: string;
  label: string;
  icon: 'dashboard' | 'bookings';
};

export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { href: '/dashboard', label: 'Bookings', icon: 'bookings' },
];

export type PublicNavItem = {
  href: string;
  label: string;
};

export const PUBLIC_NAV_ITEMS: PublicNavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/accommodations', label: 'Accommodations' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];
