// The text of the footer pages. To change a sentence, change it here.
// This is a demo store: write only what is true for this site, and nothing a real shop would have to prove.

import type { InfoPath, PageLink } from './navigation';

export interface InfoSection {
  readonly heading: string;
  /** Each one is a short paragraph. */
  readonly paragraphs: readonly string[];
  /** A short list below the paragraphs. */
  readonly details?: readonly { readonly label: string; readonly value: string }[];
}

export interface InfoContent {
  /** One line below the title. */
  readonly intro: string;
  readonly sections: readonly InfoSection[];
  /** Where a visitor may want to go from here. */
  readonly next: readonly PageLink[];
}

const COUTURE: PageLink = { path: '/couture', label: 'View couture' };
const CONTACT: PageLink = { path: '/contact', label: 'Contact us' };

const ABOUT: InfoContent = {
  intro: 'A demo store for Indian bridal and occasion wear',
  sections: [
    {
      heading: 'The store',
      paragraphs: [
        'House of Rekha shows how a small couture shop can look and work online. It is a portfolio project, not a running business.',
        'You can look through the designs, find your size, fill a bag and write an appointment request.',
      ],
    },
    {
      heading: 'What works',
      paragraphs: [
        'The search, the size panel, the bag, the wishlist and the forms all work. Please try them.',
        'What you save stays in your own browser.',
      ],
    },
    {
      heading: 'What is not real',
      paragraphs: [
        'Nothing is sold here. No order, payment or message is sent.',
        'The address, the phone number and the email on the Contact page are samples.',
      ],
    },
    {
      heading: 'The look',
      paragraphs: ['The clothes have the colour. Everything around them stays black, white and quiet.'],
    },
  ],
  next: [COUTURE, CONTACT],
};

export const INFO_CONTENT: Readonly<Partial<Record<InfoPath, InfoContent>>> = {
  '/about': ABOUT,
};
