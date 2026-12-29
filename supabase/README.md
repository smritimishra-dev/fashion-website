# Database

PostgreSQL on Supabase: products, stock, photos, appointment requests and who may do what.

## Setting up the live project

Do the steps in this order, and go on only when the check of a step is right.

Steps 1 to 4 are done on the live project, and every line of checks 1 to 3 said `true`.

To run a file: open the SQL Editor in the Supabase dashboard, start a new query, paste the **whole**
file and press Run. Each file in `checks/` only reads. All of them except check 4 show a list with a
column `ok`, and every line must say `true`.

| Step | Do | Then check |
| --- | --- | --- |
| 1 | Switch off "Allow new users to sign up" in the Auth settings | Reload the page: it is still off |
| 2 | Run `migrations/20261225000100_catalogue.sql` | `checks/1_catalogue.sql`: 10 lines. The Table Editor shows the empty tables `admins`, `products` and `stock` |
| 3 | Run `migrations/20261225000200_product_photos.sql` | `checks/2_product_photos.sql`: 4 lines. Storage shows the empty bucket `product-photos` |
| 4 | Run `seed.sql` | `checks/3_seed.sql`: 6 lines. The Table Editor shows 24 products |
| 5 | Create the users under Authentication > Users. The owner types the passwords | Both users are in the list there |
| 6 | Add the admin, see [Add an admin](#add-an-admin) | `checks/4_users.sql`: `can_log_in` is true for both, `is_admin` only for the admin |
| 7 | Log in at `/admin` as the admin | The list shows 24 products, without the words "Sample mode" at the top |
| 8 | Log in as the other user | The page says "No admin rights" |
| 9 | Run `migrations/20261229000100_discount_sale_delete.sql`, see [Discounts, the sale and deleting](#discounts-the-sale-and-deleting) | `checks/5_discount_sale_delete.sql`: 14 lines. The Table Editor shows the empty table `sale` |
| 10 | Run `migrations/20261230000100_appointments.sql`, see [Appointments](#appointments) | `checks/6_appointments.sql`: 10 lines. The Table Editor shows the empty table `appointments` |

After step 9, check 1 no longer fits: it says `false` for the number of tables and rules, and for "logged-in
users delete products". Check 5 replaces it.

Run check 5 **before** step 10. After step 10 it says `false` for the number of tables and access rules, because it
counts all of them. Check 6 looks only at the appointments and fits as long as there is no request yet.

Steps 2, 3, 9 and 10 work only once. `seed.sql` can run again: it adds what is missing and changes nothing else.

### When something is not right

- **A file stops with an error:** do not run it again yet. Keep the message and look at the Table Editor or
  Storage. If nothing of the file is there, it can be corrected and run again. If a part is there, find out
  first how to remove exactly that part.
- **An `ok` is false or empty:** stop there. The line says what was found and what was expected.
- **`can_log_in` is false:** the email of this user is not confirmed yet, so the login is refused.
- **The checks are right, but `/admin` cannot load the products:** the web API may not know the new tables
  yet. Run `notify pgrst, 'reload schema';` and wait a minute.

## Who may do what

| Who | Products | Sale | Stock | Photos | Appointments | Admins |
| --- | --- | --- | --- | --- | --- | --- |
| Visitor | read shown ones | read while it runs | available: yes or no | open by address | send a request, see taken times | nothing |
| Logged in, no admin | read shown ones | read while it runs | available: yes or no | open by address | send a request, see taken times | nothing |
| Admin | read all, add, change, delete hidden ones | read, start, change, end | read, change | list, add, replace, remove | read, change the status, delete | see the own row |

Nobody can change the id of a product through the website, because saved bags and links use it. A product
is hidden first, and only a hidden one can be deleted.

## Discounts, the sale and deleting

`migrations/20261229000100_discount_sale_delete.sql` runs inside `begin` and `commit`, so an error leaves nothing
behind. It changes no existing row. It adds:

- `products.discount_percent`: 1 to 90, or empty for no discount. The `price` always stays the normal price.
- the table `sale` with at most one row: name, percent, departments, start and an optional end. Visitors can read
  it only while it runs, so nobody learns about a planned sale. Ending a sale deletes the row.
- `save_sale(...)`, which starts or changes the sale in one step. Without a start it begins now, by the clock of
  the database.
- the right for admins to delete a product, only while it is hidden. For a product that is still shown the database
  deletes nothing.
- `on delete cascade` for `size_fits_department`, so the stock of a deleted product goes with it. The rule itself
  is the same as before.

The database stores the percents and never works out a reduced price. That rule is in one place,
`src/data/offers.ts`: the bigger of the two percents counts, and the result is rounded to whole rupees.

**Order:** run this file first, and publish the website that uses it afterwards. The earlier website works with the
changed database, but the new one cannot read the products from the old database and would show its built-in
designs.

### Undoing it

First publish the earlier website again. Then run this. It removes the sale and all discounts, and the normal prices
stay. A product that was deleted for good does not come back.

```sql
begin;
drop function public.save_sale(text, integer, text[], timestamptz, timestamptz);
drop table public.sale;
drop policy "Admins delete hidden products" on public.products;
revoke delete on public.products from authenticated;
alter table public.stock
  drop constraint size_fits_department,
  add constraint size_fits_department foreign key (product_id, sizing) references public.products (id, sizing);
alter table public.products drop column discount_percent;
notify pgrst, 'reload schema';
commit;
```

Afterwards every line of `checks/1_catalogue.sql` says `true` again, if the appointments are undone too.

## Appointments

`migrations/20261230000100_appointments.sql` also runs inside `begin` and `commit` and changes nothing that is
already there. It adds the table `appointments` with the requests of the form `/book`: name, email, phone, service, day,
time, notes, a status (new, confirmed, done, cancelled) and when the request was sent.

These are personal data, so visitors cannot read or write the table. They can only call two functions, which run with
the rights of their owner:

- `send_appointment_request(...)` checks everything again: lengths, the shape of email and phone, a known service,
  opening hours, and a time that is ahead in India and at most 90 days away. It allows three open requests for one
  email and 20 requests in one hour. The answer is one word, for example `sent` or `time-taken`, and never contains
  data. The same request sent twice is kept once.
- `get_taken_times()` tells which days and times are confirmed, but not for whom.

Only a **confirmed** appointment takes a time, so nobody can block the calendar with requests. The unique index
`one_confirmed_appointment_per_time` refuses a second one for the same time, also when two admins click at the same
moment. Admins cannot change the name, email or phone of a request.

Services, lengths and opening hours are also in `src/forms/booking.ts`. When they change there, the database needs a
new migration. A test compares the two.

A request stays until an admin deletes it. Nothing is deleted automatically, and the website sends no messages.

**Order:** run this file first, and publish the website that uses it afterwards. Without the table the form says that it
could not reach the shop.

### Removing the appointments

First publish the earlier website again. Then run this. **It deletes all requests for good.**

```sql
begin;
drop function public.send_appointment_request(text, text, text, text, date, time, text);
drop function public.get_taken_times();
drop table public.appointments;
notify pgrst, 'reload schema';
commit;
```

## Departments and sizes

Every product belongs to Couture, Jewellery or Accessories. Couture is counted in S to XXL, the other
two in "One size". The database refuses a size that does not fit the department.

The department can change as long as it fits the stock that is already there:

- not counted yet: to any department
- counted in "One size": between Jewellery and Accessories
- counted in S to XXL: not at all. Hide the product and add it again in the right department.

The sample stock of the seed counts as stock here, so its 24 products stay in Couture.

A couture product can have a type: Lehengas, Sarees, Anarkalis, Suits or Indo-Western. The type may stay
empty, and the database refuses one outside Couture.

Both tables work out their kind of size (`sizing`) on their own, and the foreign key
`size_fits_department` compares them. So the rule also holds when two people save at the same moment.

Not built yet: real sizes for rings and bangles.

## What visitors learn about stock

The shop has to say "Sold out", but the number of pieces is the business of the shop. So visitors
cannot read the `stock` table. They can call `get_availability()`, which answers yes or no for each size:

- `true`: at least one piece
- `false`: counted, and none left. Only this may be shown as "Sold out".
- no answer: nobody has counted this size, or its number is an invented sample

Hidden products are left out completely. The function runs with the rights of its owner and therefore
passes the access rules of the table. That is safe here because it takes no input, changes nothing and
returns only these three columns.

## How the shop reads

The shop pages read `products` and `sale` and call `get_availability()` with the publishable key, as any
visitor could. They check each row and leave out a broken one. If the availability does not come, nothing
counts as sold out. If the sale does not come, the normal prices are shown. If the products do not come, the
shop shows its built-in designs, for example while a free project is paused.

A change in the admin pages is seen in the shop after a reload. A visitor who is already there sees it when
they come back to the tab, or at the latest with the next page after a minute.

## Why nobody can sign up

The shop has no customer accounts, so users are created only in the dashboard. A user without a row in
`admins` has no more rights than a visitor anyway.

## Add an admin

The website cannot do this on purpose. First create the user in the Supabase dashboard, then run this
in its SQL editor with the right email:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'owner@example.com';
```

It must answer that one row was added.
