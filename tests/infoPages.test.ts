import { readFileSync, readdirSync } from 'node:fs';
import { matchPath } from 'react-router';
import { describe, expect, test } from 'vitest';
import { INFO_CONTENT, type InfoContent } from '../src/data/infoPages';
import { FOOTER_GROUPS, INFO_PAGES } from '../src/data/navigation';
import { BOOKING_FIELDS } from '../src/forms/booking';
import { CONTACT_FIELDS } from '../src/forms/contact';
import { parseOwn } from '../src/forms/ownAppointments';
import { PROFILE_FIELDS } from '../src/forms/profile';

const pages: [string, InfoContent][] = Object.entries(INFO_CONTENT);

const router = readFileSync('src/router.tsx', 'utf8');
const footer = readFileSync('src/data/navigation.ts', 'utf8');
/** Every address that is written in the two files, without the one that catches all others. */
const shopPaths = [...`${router}${footer}`.matchAll(/path: '(\/[^']*)'/g)].map(([, path]) => path ?? '');

function getTexts({ intro, sections, next }: InfoContent): string[] {
  return [
    intro,
    ...sections.flatMap(({ heading, paragraphs, details = [] }) => [
      heading,
      ...paragraphs,
      ...details.flatMap(({ label, value }) => [label, value]),
    ]),
    ...next.map(({ label }) => label),
  ];
}

describe('footer pages', () => {
  test('every link of the footer has a page', () => {
    const footerPaths = FOOTER_GROUPS.flatMap(({ links }) => links.map(({ path }) => path));
    expect(footerPaths.filter((path) => !(path in INFO_CONTENT)).sort()).toEqual(['/book', '/contact']);
    expect(Object.keys(INFO_CONTENT).sort()).toEqual(INFO_PAGES.map(({ path }) => path).sort());
  });

  test.each(pages)('%s has sections, and no text is empty or written twice', (_path, content) => {
    expect(content.sections.length).toBeGreaterThan(0);
    for (const { paragraphs } of content.sections) expect(paragraphs.length).toBeGreaterThan(0);

    const texts = getTexts(content);
    expect(texts.filter((text) => text.trim() === '' || text !== text.trim())).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  test.each(pages)('%s leads to other pages that exist', (path, { next }) => {
    expect(next.length).toBeGreaterThan(0);
    for (const link of next) {
      expect(link.path).not.toBe(path);
      expect(shopPaths.some((shopPath) => matchPath(shopPath, link.path))).toBe(true);
    }
  });
});

describe('privacy', () => {
  // A new saved value or form field has to be named on the Privacy page as well.
  test('names everything the browser keeps', () => {
    const files = ['src/store', 'src/forms'].flatMap((folder) =>
      readdirSync(folder).map((name) => readFileSync(`${folder}/${name}`, 'utf8')),
    );
    const keys = files.flatMap((file) =>
      [...file.matchAll(/createSavedValue(?:<[^(]*>)?\('([^']+)'/g)].map(([, key]) => key),
    );
    expect(keys.sort()).toEqual([
      'bookings',
      'contactMessages',
      'currentUser',
      'hof_appointments_v1',
      'hof_bag_v1',
      'hof_size_v1',
      'hof_wishlist_v1',
      'users',
    ]);
    expect(BOOKING_FIELDS).toEqual(['name', 'email', 'phone', 'service', 'date', 'time', 'notes']);
    const texts = getTexts(INFO_CONTENT['/privacy']);
    const whatIsSent = texts[texts.indexOf('What is sent') + 1];
    for (const field of BOOKING_FIELDS) expect(whatIsSent?.toLowerCase()).toContain(field);
    const sent = parseOwn([{ secret: 'a'.repeat(64), service: 'bridal', date: '2026-12-28', time: '17:00' }]);
    expect(Object.keys(sent[0] ?? {})).toEqual(['secret', 'service', 'date', 'time', 'isArrived']);
    expect(CONTACT_FIELDS).toEqual(['name', 'email', 'subject', 'message']);
    expect(PROFILE_FIELDS).toEqual(['name', 'email', 'phone']);
  });
});
