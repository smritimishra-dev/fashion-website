# Database

PostgreSQL on Supabase. Run the files in this order:

1. `migrations/20261225000100_catalogue.sql`: products, stock, admins and who may do what
2. `migrations/20261225000200_product_photos.sql`: the place for photos, with size and type limits
3. `seed.sql`: the 24 products of the shop, with **sample** stock numbers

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

## Before the first login

In the Auth settings of the project, switch off "Allow new users to sign up". Users are then created
only in the dashboard. A user without a row in `admins` has no more rights than a visitor anyway.

## Add an admin

The website cannot do this on purpose. First create the user in the Supabase dashboard, then run this
in its SQL editor with the right email:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'owner@example.com';
```

It must answer that one row was added.
