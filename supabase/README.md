# Database

PostgreSQL on Supabase. Run the files in this order:

1. `migrations/20261225000100_catalogue.sql`: products, stock, admins and who may do what
2. `migrations/20261225000200_product_photos.sql`: the place for photos, with size and type limits
3. `seed.sql`: the 24 products of the shop, with **sample** stock numbers

| Who | Products | Stock | Photos | Admins |
| --- | --- | --- | --- | --- |
| Visitor | read shown ones | nothing | open by address | nothing |
| Logged in, no admin | read shown ones | nothing | open by address | nothing |
| Admin | read all, add, change | read, change | list, add, replace, remove | see the own row |

Nobody can delete a product or change its id through the website. Saved bags and links use the id,
so a product is hidden instead.

## Add an admin

The website cannot do this on purpose. First create the user in the Supabase dashboard, then run this
in its SQL editor with the right email:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'owner@example.com';
```

It must answer that one row was added.
