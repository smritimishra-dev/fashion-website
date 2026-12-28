import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const ROOT = new URL('../', import.meta.url);

/** Every /assets/ file that the start page, the products, the pages or a style file names. */
function readUsedFiles(): string[] {
  const sources = readdirSync(new URL('src/', ROOT), { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(tsx?|css)$/.test(file))
    .map((file) => `src/${file.replaceAll('\\', '/')}`);
  const names = ['index.html', ...sources].flatMap((file) => {
    const text = readFileSync(new URL(file, ROOT), 'utf8');
    return [...text.matchAll(/\/assets\/([^'"`()/]+\.\w+)/g)].map((match) => decodeURI(match[1]!));
  });
  return [...new Set(names)];
}

const usedFiles = readUsedFiles();
const files = readdirSync(new URL('public/assets/', ROOT));

test('every photo and film that the shop names is in the assets folder', () => {
  expect(usedFiles).toContain('home-film.mp4');
  expect(usedFiles.filter((file) => !files.includes(file))).toEqual([]);
});

test('the assets folder has no unused file, because all of it is published', () => {
  expect(files.filter((file) => !usedFiles.includes(file))).toEqual([]);
});
