// The text of the footer pages. To change a sentence, change it here.
// This is a demo store: write only what is true for this site, and nothing a real shop would have to prove.

import { DEFAULT_SIZE } from '../store/bagLine';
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
  /** The headings are questions, and a click opens the answer. */
  readonly isFolded?: boolean;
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
        'You can look through the designs, find your size, fill a bag and ask for an appointment.',
      ],
    },
    {
      heading: 'What works',
      paragraphs: [
        'The search, the size panel, the bag, the wishlist and the forms all work. Please try them.',
        'What you save stays in your own browser. Only an appointment request can go to the people who run the shop.',
      ],
    },
    {
      heading: 'What is not real',
      paragraphs: [
        'Nothing is sold here. No order or payment is taken, and the contact form sends nothing.',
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
        'A request is not a booking yet. After you send one, your account page shows when the shop confirms it.',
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

const SHIPPING: InfoContent = {
  intro: 'Nothing is shipped from this demo store',
  sections: [
    {
      heading: 'Orders',
      paragraphs: ['You cannot order here. The Checkout button in the bag only shows a short note, and no parcel is sent.'],
    },
    {
      heading: 'The line in your bag',
      paragraphs: ['The bag says that shipping is complimentary. This is part of the demo, not a promise.'],
    },
    {
      heading: 'Delivery and returns',
      paragraphs: [
        'We name no delivery times and no rules for returns, because there is no order they could belong to.',
        'A real store would explain both here before it takes its first order.',
      ],
    },
  ],
  next: [{ path: '/bag', label: 'Your bag' }, { path: '/faq', label: 'Questions and answers' }],
};

const PAYMENTS: InfoContent = {
  intro: 'Nothing to pay, and no fees',
  sections: [
    {
      heading: 'Payment',
      paragraphs: [
        'This demo store takes no payment. No page of the shop asks for a card, a bank account or a UPI ID.',
        'If a page with our name ever asks you for one, please do not enter it.',
      ],
    },
    {
      heading: 'Prices',
      paragraphs: [
        'Prices are shown in Indian rupees. They belong to the demo and are not an offer to sell.',
        'The total in your bag is the price of each piece times the quantity. A reduced piece counts with its new price. Nothing is added, and sold out pieces are not counted.',
      ],
    },
    {
      heading: 'Appointments',
      paragraphs: ['Asking for an appointment costs nothing. The form does not ask how you want to pay.'],
    },
  ],
  next: [{ path: '/shipping', label: 'Shipping' }, { path: '/terms', label: 'Terms and conditions' }],
};

const FAQ: InfoContent = {
  intro: 'Short answers about this demo store',
  isFolded: true,
  sections: [
    {
      heading: 'Can I really order something?',
      paragraphs: [
        'No. This is a demo store. The Checkout button only shows a note.',
        'Nothing is ordered or paid, and your bag stays as it is.',
      ],
    },
    {
      heading: 'Which sizes are there?',
      paragraphs: [`Couture comes in sizes ${SIZE_RANGE}. Jewellery and accessories come in one size.`],
    },
    {
      heading: 'How does “Find my size” work?',
      paragraphs: [
        'You find it on the page of every couture design. Enter your height and weight, or your exact measurements, and it suggests a size.',
        'It is an estimate from a sample size chart. Exact measurements give a better answer than height and weight.',
      ],
    },
    {
      heading: 'Why is a size already chosen?',
      paragraphs: [
        `Every couture page starts with size ${DEFAULT_SIZE}, or with another size if that is sold out. You can always pick a different one.`,
        'If you chose a size in “Find my size”, we select that one instead.',
        'If your saved size is sold out in a design, nothing is selected and you choose yourself.',
      ],
    },
    {
      heading: 'Will my bag still be there tomorrow?',
      paragraphs: [
        'Yes, in the same browser on the same device. The same is true for your wishlist.',
        'On another device, or after a private window is closed, the bag is empty.',
      ],
    },
    {
      heading: 'Is my appointment booked?',
      paragraphs: [
        'Not yet. The form sends your request to the people who run this demo store. They can call or write to you, but the site itself sends no messages.',
        'Open your account page in the same browser to see the answer. Please do not travel before it says “Confirmed”.',
        'If the page says “Request saved in this browser”, it could not be sent and nobody has seen it.',
      ],
    },
    {
      heading: 'Can I change or cancel my appointment?',
      paragraphs: [
        'Yes, if the page said “Request sent”. Open your account page in the same browser on the same device.',
        'While the shop has not answered, your change counts at once. When the appointment is confirmed, you ask for the change, and the old time stays valid until the shop accepts.',
      ],
    },
    {
      heading: 'Will somebody answer my message?',
      paragraphs: ['No. The contact form saves your message only in your browser. It is not sent.'],
    },
    {
      heading: 'How do I delete what I saved?',
      paragraphs: [
        'You can empty the bag and the wishlist on their pages, and delete your size in “Find my size”.',
        'For everything else in your browser, delete the data of this website in its settings.',
        'An appointment request that was sent is also stored at the shop. The page “Privacy and cookies” says how to have it deleted there.',
      ],
    },
  ],
  next: [{ path: '/privacy', label: 'Privacy and cookies' }, CONTACT],
};

// Every sentence here describes the code: src/store/, src/forms/, src/data/shopDatabase.ts, src/data/appointments.ts,
// index.html, src/admin/supabaseSource.ts and supabase/migrations/. It has to be true with and without a database.
// The "secret code" is the secret of a request in src/forms/ownAppointments.ts, its "fingerprint" the hash of it.
// When one of these files saves or loads something else, change the text too.
const PRIVACY: InfoContent = {
  intro: 'What this site saves, and where',
  sections: [
    {
      heading: 'In short',
      paragraphs: [
        'An appointment request, and a change to it, can be sent to the people who run this demo store. The form says so before you fill it in. Everything else you enter in the forms of the shop stays in your browser.',
        'The site sets no cookies of its own. It has no ads, no visitor statistics and no tracking tools.',
      ],
    },
    {
      heading: 'When you ask for an appointment',
      paragraphs: [
        'When the page says “Request sent”, your request is stored in a database at Supabase, a company that keeps the data of this site.',
        'The people who run the shop can read it after they log in. They need it to answer you by phone or email.',
        'Your browser makes a secret code for each request and keeps it. With this code, your account page shows the request and lets you change or cancel it. So anybody who uses this browser can do the same. Your name, email, phone number and notes are not shown there.',
        'Other visitors can see that a confirmed time is taken, but not by whom.',
        'The request stays there until the shop deletes it. To have it deleted, send another request with the same email and ask for it in the notes.',
      ],
      details: [
        { label: 'What is sent', value: 'Name, email, phone number, service, date, time, your notes and the secret code' },
        {
          label: 'What is added',
          value:
            'When you sent it, if it is new, confirmed, done or cancelled, the change you ask for, how often you changed the time, and if the shop said no',
        },
        { label: 'What is not stored there', value: 'The secret code itself. The database has only a fingerprint of it.' },
      ],
    },
    {
      heading: 'What your browser keeps',
      paragraphs: [
        'These things are saved in the storage of your browser, so they are still there when you come back.',
        'Until you close the tab, the browser also remembers how far you scrolled and which pages you moved between.',
      ],
      details: [
        { label: 'Bag', value: 'Design, size and quantity' },
        { label: 'Wishlist', value: 'The designs you marked' },
        {
          label: 'Your size',
          value: 'Only the size you chose in “Find my size”. Height, weight and measurements are not saved.',
        },
        { label: 'Profile', value: 'Name, email and phone number. They stay saved after you log out.' },
        {
          label: 'Appointment requests that were sent',
          value:
            'Service, date, time, the secret code and if the request arrived. It is saved just before sending, so it is also there when the connection fails.',
        },
        {
          label: 'Appointment requests that were not sent',
          value:
            'Only when the page said “Request saved in this browser”: name, email, phone number, service, date, time, your notes and when you saved it',
        },
        { label: 'Contact messages', value: 'Name, email, subject, message and when you saved the message' },
      ],
    },
    {
      heading: 'How to delete it',
      paragraphs: [
        'You can empty the bag and the wishlist on their pages, and delete your size in “Find my size”.',
        'You can remove an appointment from the list on your account page when it is over, done, cancelled or no longer at the shop.',
        'Everything else in your browser has no delete button here. To remove it, delete the data of this website in the settings of your browser.',
        'After that, you can no longer see or change your appointments here. The shop still has them.',
        'On a shared computer, the next person can open your saved profile and your appointments. Please delete the data when you are done.',
      ],
    },
    {
      heading: 'Other companies',
      paragraphs: [
        'Your browser loads parts of this site from other companies. They see your IP address and technical data, such as the type of your browser. They have their own privacy rules.',
        'The words you search for are part of the page address. They can stay in your browser history, and Vercel sees them when such an address is opened or reloaded.',
      ],
      details: [
        { label: 'Vercel', value: 'Hosts this site.' },
        { label: 'Google Fonts', value: 'Sends the typeface.' },
        {
          label: 'Supabase',
          value:
            'Can send the products, a sale, what is sold out, photos and the times that are taken. It also stores the appointment requests and your changes to them. Nothing else that you enter in the shop goes there.',
        },
      ],
    },
    {
      heading: 'Admin pages',
      paragraphs: [
        'Only the people who run the shop log in there. Supabase checks their email and password. The login then stays in their browser until they log out.',
      ],
    },
    {
      heading: 'If this becomes a real store',
      paragraphs: ['This page describes the demo. A real store needs a full privacy policy before it takes orders.'],
    },
  ],
  next: [CONTACT, { path: '/faq', label: 'Questions and answers' }],
};

const TERMS: InfoContent = {
  intro: 'Short and plain, for a demo store',
  sections: [
    {
      heading: 'What you can do here',
      paragraphs: ['Look around and try everything. You cannot buy anything.'],
    },
    {
      heading: 'No order and no booking',
      paragraphs: [
        'A full bag, a click on Checkout or a form does not create an order or a contract. An appointment is agreed only when the shop confirms it, and a new time only when the shop accepts it.',
      ],
    },
    {
      heading: 'Designs, prices and sizes',
      paragraphs: [
        'Designs, prices and what is sold out can be wrong, and can change at any time.',
        'A suggested size is an estimate from a sample size chart. Colours can look different on your screen.',
      ],
    },
    {
      heading: 'About this text',
      paragraphs: [
        'This page explains the demo in plain words. It is not legal advice and not a contract.',
        'A real store needs proper terms before it opens.',
      ],
    },
  ],
  next: [
    { path: '/privacy', label: 'Privacy and cookies' },
    { path: '/payments', label: 'Fees and payment' },
  ],
};

const CAREERS: InfoContent = {
  intro: 'There are no open positions',
  sections: [
    {
      heading: 'Working with us',
      paragraphs: [
        'House of Rekha is a demo store, so it is not hiring.',
        'Please do not send an application. The contact form saves only in your browser, and nobody would read it.',
      ],
    },
    {
      heading: 'While you are here',
      paragraphs: ['You can read what this store is, or ask for an appointment.'],
    },
  ],
  next: [{ path: '/about', label: 'About us' }, BOOKING],
};

const STOCKISTS: InfoContent = {
  intro: 'There are no stockists yet',
  sections: [
    {
      heading: 'Where to see the designs',
      paragraphs: ['No other shop carries House of Rekha. The place to see the designs is this site.'],
    },
    {
      heading: 'Before you travel',
      paragraphs: ['The address on the Contact page is a sample. There is no shop to visit there.'],
    },
  ],
  next: [COUTURE, CONTACT],
};

/** Every footer page needs a text here, otherwise the types do not fit. */
export const INFO_CONTENT: Readonly<Record<InfoPath, InfoContent>> = {
  '/about': ABOUT,
  '/sustainability': SUSTAINABILITY,
  '/couture-process': COUTURE_PROCESS,
  '/careers': CAREERS,
  '/shipping': SHIPPING,
  '/faq': FAQ,
  '/stockists': STOCKISTS,
  '/privacy': PRIVACY,
  '/payments': PAYMENTS,
  '/terms': TERMS,
};
