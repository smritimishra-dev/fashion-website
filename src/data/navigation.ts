export interface PageLink {
  readonly path: string;
  readonly label: string;
  /** Still an HTML page in public/, so the browser has to load it. */
  readonly isHtmlPage?: boolean;
}

export const MAIN_LINKS: readonly PageLink[] = [
  { path: '/', label: 'Home' },
  { path: '/explore', label: 'Explore Designs' },
  { path: '/new-in', label: 'New In' },
  { path: '/signature', label: 'Signature Designs' },
  { path: '/book_now.html', label: 'Book Now', isHtmlPage: true },
  { path: '/contact.html', label: 'Contact', isHtmlPage: true },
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
      { path: '/contact.html', label: 'Contact Us', isHtmlPage: true },
      { path: '/book_now.html', label: 'Book an Appointment', isHtmlPage: true },
      ...HELP_LINKS,
    ],
  },
  { title: 'Legal', links: LEGAL_LINKS },
];

/** Footer pages whose text is not written yet. */
export const INFO_PAGES: readonly PageLink[] = [...COMPANY_LINKS, ...HELP_LINKS, ...LEGAL_LINKS];
