import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { build } from 'vite';

interface Script {
  isEntry: boolean;
  imports: string[];
  files: string[];
}

const scripts = new Map<string, Script>();

beforeAll(async () => {
  // Vitest sets this to "test", and then Vite would build the development version.
  vi.stubEnv('NODE_ENV', 'production');
  const result = await build({ logLevel: 'silent', build: { write: false } });
  if (!('output' in result)) throw new Error('Expected one finished build');
  for (const file of result.output) {
    if (file.type !== 'chunk') continue;
    const files = file.moduleIds.map((id) => id.replaceAll('\\', '/'));
    scripts.set(file.fileName, { isEntry: file.isEntry, imports: file.imports, files });
  }
}, 60_000);

afterAll(() => {
  vi.unstubAllEnvs();
});

function getFirstLoad(): Script[] {
  const names = new Set([...scripts].filter(([, script]) => script.isEntry).map(([name]) => name));
  for (const name of names) scripts.get(name)?.imports.forEach((other) => names.add(other));
  return [...names].flatMap((name) => scripts.get(name) ?? []);
}

test('the build has no sample data', () => {
  const files = [...scripts.values()].flatMap((script) => script.files);
  expect(files.some((file) => file.endsWith('/src/admin/AdminApp.tsx'))).toBe(true);
  expect(files.filter((file) => file.includes('/src/admin/sample/'))).toEqual([]);
});

test('visitors of the shop download neither the admin pages nor the database library', () => {
  const files = getFirstLoad().flatMap((script) => script.files);
  expect(files.some((file) => file.endsWith('/src/main.tsx'))).toBe(true);
  expect(files.filter((file) => file.includes('/src/admin/') || file.includes('/@supabase/'))).toEqual([]);
});
