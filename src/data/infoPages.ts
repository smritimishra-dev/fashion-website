// The text of the footer pages. To change a sentence, change it here.
// This is a demo store: write only what is true for this site, and nothing a real shop would have to prove.

import type { InfoPath, PageLink } from './navigation';
import { SIZES } from './products';
import { OPENING_HOURS } from './shop';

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
const BOOKING: PageLink = { path: '/book', label: 'Book an appointment' };

/** For example "S to XXL". */
const SIZE_RANGE = `${SIZES[0]} to ${SIZES[SIZES.length - 1]}`;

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

const SUSTAINABILITY: InfoContent = {
  intro: 'Only what we can say honestly',
  sections: [
    {
      heading: 'No green labels',
      paragraphs: [
        'This is a demo store. There is no workshop and no supplier that we could report on.',
        'So we make no promise about fabrics, wages or the climate.',
      ],
    },
    {
      heading: 'What a real store should tell you',
      paragraphs: [
        'Where the fabric comes from. Who sews the pieces, and how they are paid. What happens to the fabric that is left over.',
        'If you buy couture somewhere, these are good questions to ask.',
      ],
    },
    {
      heading: 'Choose well',
      paragraphs: [
        'The simplest step is to buy less, and to choose a piece you will wear again.',
        'A good fit helps with that. This is why every couture page has “Find my size”.',
      ],
    },
  ],
  next: [{ path: '/couture-process', label: 'Couture process' }, COUTURE],
};

const COUTURE_PROCESS: InfoContent = {
  intro: 'From a design on the screen to a piece that fits',
  sections: [
    {
      heading: 'Choose a design',
      paragraphs: [
        'Begin with the couture pages. Look at all designs, or only at one type, such as lehengas or sarees.',
        'The wishlist keeps the ones you like.',
      ],
    },
    {
      heading: 'Find your size',
      paragraphs: [
        `Couture comes in sizes ${SIZE_RANGE}. “Find my size” suggests one from your height and weight, or from exact measurements.`,
        'The answer is an estimate, because the size chart is a sample.',
      ],
    },
    {
      heading: 'Ask for an appointment',
      paragraphs: [
        'The appointment form is for exact measurements, alterations or a design of your own. You choose a service, a day and a time.',
        'In this demo the request stays in your browser. No appointment is booked.',
      ],
      details: OPENING_HOURS.map(({ days, hours }) => ({ label: days, value: hours })),
    },
    {
      heading: 'What would come next',
      paragraphs: [
        'In a real couture house, measuring, sewing and a fitting would follow. This demo store makes no clothes, so the process ends here.',
      ],
    },
  ],
  next: [COUTURE, BOOKING],
};

export const INFO_CONTENT: Readonly<Partial<Record<InfoPath, InfoContent>>> = {
  '/about': ABOUT,
  '/sustainability': SUSTAINABILITY,
  '/couture-process': COUTURE_PROCESS,
};
