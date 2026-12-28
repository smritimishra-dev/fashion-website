export interface PageLink {
  readonly path: string;
  readonly label: string;
}

const COMPANY_LINKS = [
  { path: '/about', label: 'About Us' },
  { path: '/sustainability', label: 'Sustainability' },
  { path: '/couture-process', label: 'Couture Process' },
  { path: '/careers', label: 'Careers' },
] as const satisfies readonly PageLink[];

const HELP_LINKS = [
  { path: '/shipping', label: 'Shipping' },
  { path: '/faq', label: 'FAQs' },
  { path: '/stockists', label: 'Stockists' },
] as const satisfies readonly PageLink[];

const LEGAL_LINKS = [
  { path: '/privacy', label: 'Privacy & Cookies' },
  { path: '/payments', label: 'Fees and Payment' },
  { path: '/terms', label: 'Terms and Conditions' },
] as const satisfies readonly PageLink[];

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

/** The footer pages that only hold text. The text itself is in infoPages.ts. */
export const INFO_PAGES = [...COMPANY_LINKS, ...HELP_LINKS, ...LEGAL_LINKS] as const;
export type InfoPath = (typeof INFO_PAGES)[number]['path'];
