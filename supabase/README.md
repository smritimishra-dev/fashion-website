# Database

PostgreSQL on Supabase: products, stock, photos and who may do what.

## Setting up the live project

Do the steps in this order, and go on only when the check of a step is right.

Steps 1 to 4 are done on the live project, and every line of checks 1 to 3 said `true`.

To run a file: open the SQL Editor in the Supabase dashboard, start a new query, paste the **whole**
file and press Run. Each file in `checks/` only reads. Checks 1 to 3 show a list with a column `ok`,
and every line must say `true`.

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

Steps 2 and 3 work only once. `seed.sql` can run again: it adds what is missing and changes nothing else.

### When something is not right

- **A file stops with an error:** do not run it again yet. Keep the message and look at the Table Editor or
  Storage. If nothing of the file is there, it can be corrected and run again. If a part is there, find out
  first how to remove exactly that part.
- **An `ok` is false or empty:** stop there. The line says what was found and what was expected.
- **`can_log_in` is false:** the email of this user is not confirmed yet, so the login is refused.
- **The checks are right, but `/admin` cannot load the products:** the web API may not know the new tables
  yet. Run `notify pgrst, 'reload schema';` and wait a minute.

## Who may do what

| Who | Products | Stock | Photos | Admins |
| --- | --- | --- | --- | --- |
| Visitor | read shown ones | available: yes or no | open by address | nothing |
| Logged in, no admin | read shown ones | available: yes or no | open by address | nothing |
| Admin | read all, add, change | read, change | list, add, replace, remove | see the own row |

Nobody can delete a product or change its id through the website. Saved bags and links use the id,
so a product is hidden instead.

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

The shop pages read `products` and call `get_availability()` with the publishable key, as any visitor could.
They check each row and leave out a broken one. If the availability does not come, nothing counts as sold
out. If the products do not come, the shop shows its built-in designs, for example while a free project is
paused.

A change in the admin pages is seen in the shop after a reload.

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
