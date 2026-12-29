// These tests compare the SQL file with the form. They do not run the SQL.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MAX_DAYS_AHEAD, MAX_LENGTHS, SERVICES, getTimes } from '../src/forms/booking';

const readSql = (name: string) =>
  readFileSync(new URL(`../supabase/${name}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const sql = readSql('migrations/20261230000100_appointments.sql');
const check = readSql('checks/6_appointments.sql');

const quoteAll = (texts: readonly string[]) => texts.map((text) => `'${text}'`).join(', ');
const FUNCTIONS = ['send_appointment_request(text, text, text, text, date, time, text)', 'get_taken_times()'];

test('the file is saved completely or not at all', () => {
  const commands = sql.replace(/^--.*\n/gm, '').trim();
  expect(commands.startsWith('begin;')).toBe(true);
  expect(commands.endsWith("notify pgrst, 'reload schema';\n\ncommit;")).toBe(true);
});

test('the form and the database have the same services, lengths and opening hours', () => {
  expect(sql).toContain(`service in (${quoteAll(SERVICES.map(({ value }) => value))})`);
  for (const [field, longest] of Object.entries(MAX_LENGTHS)) {
    expect(sql).toContain(`char_length(${field}) <= ${longest}`);
  }
  expect(sql).toContain(`chosen_day <= shop_now::date + ${MAX_DAYS_AHEAD}`);

  const now = new Date('2026-12-25T10:30+05:30');
  const [saturday, sunday, monday] = ['2026-12-26', '2026-12-27', '2026-12-28'].map((day) => getTimes(day, now));
  expect(sql).toContain(`isodow from chosen_day) = 6\n      then array[${quoteAll(saturday ?? [])}]::time[]`);
  expect(sql).toContain(`else array[${quoteAll(monday ?? [])}]::time[]`);
  expect(sunday).toEqual(monday);
});

test('visitors get no right on the table, only on the two functions', () => {
  expect(sql).toContain('alter table public.appointments enable row level security;');
  expect(sql).toContain('revoke all on public.appointments from public, anon, authenticated;');
  expect(sql).not.toMatch(/on public\.appointments to [^;]*anon/);

  const granted = [...sql.matchAll(/grant execute on function public\.([^;]+?)\s+to anon, authenticated;/g)];
  expect(granted.map(([, name]) => name)).toEqual(FUNCTIONS);
  for (const name of FUNCTIONS) {
    expect(sql).toContain(`revoke execute on function public.${name} from public;`);
    expect(check.replaceAll('\n', ' ')).toContain(`public.${name}', 'execute')`);
  }
  // Without this, somebody could put their own tables in front of the real ones.
  expect(sql.match(/security definer\nset search_path = ''/g)).toHaveLength(FUNCTIONS.length);
});

test('only a confirmed appointment takes a time', () => {
  expect(sql).toMatch(/create unique index \w+ on public\.appointments \(day, start_time\)\n {2}where status = 'confirmed';/);
  const [, takenTimes = ''] = sql.split('create function public.get_taken_times()');
  expect(takenTimes).toContain('returns table (day date, start_time time)');
  expect(takenTimes).toContain("where saved.status = 'confirmed'");
});

test('the check for the live project expects the right number of access rules', () => {
  expect(check).toContain(`tablename = 'appointments'), '${sql.match(/^create policy/gm)?.length}')`);
});

test('the way back in the README removes everything that the file adds', () => {
  const [, afterTitle = ''] = readSql('README.md').split('### Removing the appointments');
  const undo = /```sql\n([^`]+)```/.exec(afterTitle)?.[1] ?? '';
  const added = [...sql.matchAll(/^create (table|function) public\.(\w+)/gm)].map(([, kind, name]) => `${kind} ${name}`);
  const removed = [...undo.matchAll(/^drop (table|function) public\.(\w+)/gm)].map(([, kind, name]) => `${kind} ${name}`);
  expect(added.sort()).toEqual(removed.sort());
  // The index and the access rules go with the table. Nothing else may be changed.
  expect(sql).not.toMatch(/^(alter table|create trigger|create policy)(?![^;]*public\.appointments)/gm);
});
