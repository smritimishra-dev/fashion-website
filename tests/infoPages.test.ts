import { readFileSync, readdirSync } from 'node:fs';
import { matchPath } from 'react-router';
import { describe, expect, test } from 'vitest';
import { INFO_CONTENT, type InfoContent } from '../src/data/infoPages';
import { BOOKING_FIELDS } from '../src/forms/booking';
import { CONTACT_FIELDS } from '../src/forms/contact';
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
      'hof_bag_v1',
      'hof_size_v1',
      'hof_wishlist_v1',
      'users',
    ]);
    expect(BOOKING_FIELDS).toEqual(['name', 'email', 'phone', 'service', 'date', 'time', 'notes']);
    expect(CONTACT_FIELDS).toEqual(['name', 'email', 'subject', 'message']);
    expect(PROFILE_FIELDS).toEqual(['name', 'email', 'phone']);
  });
});
