export interface PageLink {
  readonly path: string;
  readonly label: string;
}

export const MAIN_LINKS: readonly PageLink[] = [
  { path: '/', label: 'Home' },
  { path: '/explore', label: 'Explore Designs' },
  { path: '/new-in', label: 'New In' },
  { path: '/signature', label: 'Signature Designs' },
  { path: '/book', label: 'Book Now' },
  { path: '/contact', label: 'Contact' },
];

const COMPANY_LINKS: readonly PageLink[] = [
  { path: '/about', label: 'About Us' },
  { path: '/sustainability', label: 'Sustainability' },
  { path: '/couture-process', label: 'Couture Process' },
  { path: '/careers', label: 'Careers' },
];

const HELP_LINKS: readonly PageLink[] = [
  { path: '/shipping', label: 'Shipping' },
  { path: '/faq', label: 'FAQs' },
  { path: '/stockists', label: 'Stockists' },
];

const LEGAL_LINKS: readonly PageLink[] = [
  { path: '/privacy', label: 'Privacy & Cookies' },
  { path: '/payments', label: 'Fees and Payment' },
  { path: '/terms', label: 'Terms and Conditions' },
];

export const FOOTER_GROUPS: readonly { title: string; links: readonly PageLink[] }[] = [
  { title: 'The Company', links: COMPANY_LINKS },
  {
    title: 'Need Help',
    links: [
      { path: '/contact', label: 'Contact Us' },
      { path: '/book', label: 'Book an Appointment' },
      ...HELP_LINKS,
    ],
  },
  { title: 'Legal', links: LEGAL_LINKS },
];

/** Footer pages whose text is not written yet. */
export const INFO_PAGES: readonly PageLink[] = [...COMPANY_LINKS, ...HELP_LINKS, ...LEGAL_LINKS];
