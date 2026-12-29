// These tests compare the second SQL file about appointments with the form and the README. They do not run the SQL.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MAX_DAYS_AHEAD, getTimes } from '../src/forms/booking';

const readSql = (name: string) =>
  readFileSync(new URL(`../supabase/${name}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const sql = readSql('migrations/20261231000100_customer_appointments.sql');
const check = readSql('checks/7_customer_appointments.sql');
const readme = readSql('README.md');

const quoteAll = (texts: readonly string[]) => texts.map((text) => `'${text}'`).join(', ');
/** The text of one function, from its name to its end. */
const getFunction = (name: string) => sql.split(`create function ${name}(`)[1]?.split('\n$$;')[0] ?? '';

const VISITOR_FUNCTIONS = [
  'send_appointment_request(text, text, text, text, date, time, text, text)',
  'get_own_appointments(text[])',
  'change_own_appointment(text, text, date, time)',
];
const ADMIN_FUNCTION = 'answer_asked_change(uuid, boolean, text, date, time)';

test('the file is saved completely or not at all', () => {
  const commands = sql.replace(/^--.*\n/gm, '').trim();
  expect(commands.startsWith('begin;')).toBe(true);
  expect(commands.endsWith("notify pgrst, 'reload schema';\n\ncommit;")).toBe(true);
});

test('new and moved requests have the opening hours of the form', () => {
  const rule = getFunction('private.is_open_time');
  const now = new Date('2026-12-25T10:30+05:30');
  const [saturday, monday] = ['2026-12-26', '2026-12-28'].map((day) => getTimes(day, now));
  expect(rule).toContain(`isodow from chosen_day) = 6\n          then array[${quoteAll(saturday ?? [])}]::time[]`);
  expect(rule).toContain(`else array[${quoteAll(monday ?? [])}]::time[]`);
  expect(rule).toContain(`::date + ${MAX_DAYS_AHEAD}\n`);
  expect(getFunction('public.send_appointment_request')).toContain('private.is_open_time(chosen_day, chosen_time)');
  expect(getFunction('public.change_own_appointment')).toContain('private.is_open_time(new_day, new_time)');
});

test('every function is closed for all first, and then opened for the right people', () => {
  const granted = [...sql.matchAll(/grant execute on function public\.([^;]+?)\s+to ([^;]+);/g)];
  expect(granted.map(([, name, roles]) => [name, roles])).toEqual([
    ...VISITOR_FUNCTIONS.map((name) => [name, 'anon, authenticated']),
    [ADMIN_FUNCTION, 'authenticated'],
  ]);
  for (const name of [...VISITOR_FUNCTIONS, ADMIN_FUNCTION]) {
    // By name too: Supabase opens new functions for anon and authenticated, not only for public.
    expect(sql.replaceAll('\n  from', ' from')).toContain(
      `revoke execute on function public.${name} from public, anon, authenticated;`,
    );
    expect(check).toContain(`public.${name}'`);
  }
  const functions = sql.match(/^create function (public|private)\./gm) ?? [];
  expect(functions).toHaveLength(VISITOR_FUNCTIONS.length + 3);
  expect(sql.match(/^set search_path = ''$/gm)).toHaveLength(functions.length);
  expect(sql.match(/^security definer$/gm)).toHaveLength(VISITOR_FUNCTIONS.length + 1);
  expect(getFunction('public.answer_asked_change')).toMatch(/begin\n {2}if private\.is_admin\(\) is not true then\n {4}raise/);
});

test('the earlier website can still send its seven values', () => {
  const inputs = getFunction('public.send_appointment_request').split('\n)')[0] ?? '';
  expect(inputs.match(/^ {2}\w+/gm)?.map((name) => name.trim())).toEqual([
    'customer_name',
    'customer_email',
    'customer_phone',
    'chosen_service',
    'chosen_day',
    'chosen_time',
    'customer_notes',
    'customer_secret',
  ]);
  expect(inputs.match(/default null/g)).toHaveLength(1);
  expect(inputs).toMatch(/customer_secret text default null$/);
});

test('a known secret is answered before any rule can refuse the request', () => {
  const send = getFunction('public.send_appointment_request');
  const known = send.indexOf('saved.secret_hash = new_hash');
  expect(known).toBeGreaterThan(send.indexOf('pg_advisory_xact_lock(20261230)'));
  for (const refusal of ['time-closed', 'time-taken', 'too-many-from-you', 'too-many']) {
    expect(send.indexOf(`'${refusal}'`)).toBeGreaterThan(known);
  }
});

test('one appointment can be moved as often as the website and the README say', () => {
  expect(getFunction('public.change_own_appointment')).toContain('own.move_count >= 5');
  expect(readFileSync('src/components/YourAppointments.tsx', 'utf8')).toContain('changed this appointment five times');
  expect(readme).toContain('One appointment can be moved five times.');
});

test('nobody reads the hash, and a customer gets no name, email, phone or notes', () => {
  const columns = /grant select \(([^)]+)\)/.exec(sql)?.[1] ?? '';
  expect(sql.indexOf('revoke select on public.appointments from authenticated;')).toBeGreaterThan(0);
  expect(columns).toContain('asked_time');
  expect(columns).not.toContain('secret');
  expect(getFunction('public.get_own_appointments')).not.toMatch(/saved\.(id|name|email|phone|notes)\b/);
});

test('the README says how many lines the check has', () => {
  const lines = check.match(/^ {2}\('/gm)?.length;
  expect(readme).toContain(`\`checks/7_customer_appointments.sql\`: ${lines} lines.`);
});

test('the way back in the README removes everything that the file adds', () => {
  const [, afterTitle = ''] = readme.split('### Undoing the part for customers');
  const undo = /```sql\n([^`]+)```/.exec(afterTitle)?.[1] ?? '';
  const getNames = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => match.slice(1).join(' ')).sort();
  for (const kind of ['function (?:public|private)\\.', 'trigger ']) {
    expect(getNames(undo, new RegExp(`^drop ${kind}(\\w+)`, 'gm'))).toEqual(
      getNames(sql, new RegExp(`^create ${kind}(\\w+)`, 'gm')),
    );
  }
  expect(getNames(undo, /^ {2}drop column (\w+)/gm)).toEqual(getNames(sql, /^ {2}add column (\w+)/gm));
  expect(undo).toContain('grant select on public.appointments to authenticated;');
  // The file before has the function that comes back.
  expect(undo).toContain('-- Paste the part "Sending a request" here.');
  expect(readSql('migrations/20261230000100_appointments.sql')).toContain('-- Sending a request ---');
});
