import { readFileSync } from 'node:fs';
import { matchPath } from 'react-router';
import { describe, expect, test } from 'vitest';
import { INFO_CONTENT, type InfoContent } from '../src/data/infoPages';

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
