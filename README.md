# Academy Dost

One portal for institutes: students, fees, attendance, tests and results. A product managed by SkillTek.

- `src/app/(site)`: the product website
- `src/app/admin`, `teacher`, `student`: the portal
- `prisma`: the database schema and migrations

## One database, many institutes

Every table has an `instituteId`. PostgreSQL row level security shows and changes only the rows of the institute that is asking, so a mistake in the code cannot show one institute's data to another.

- `src/lib/prisma.ts`: names the institute before every query. Use `prisma` everywhere, and `inTransaction` for several writes together.
- `src/lib/account.ts`: sign-in, before the institute is known.
- `prisma/migrations`: the tables and the rules.

The portal must connect as `academydost_app`, never as `postgres`: the owner can skip the rules.

## The owner page

`/owner` is for the person who runs Academy Dost: add institutes, make their first admin login, note payments, pause and start again. It has its own login and its own database role, `academydost_owner`, which can count students but not read them.

Each institute has a code of 2 to 4 letters, the first part of its roll numbers (CA-26-001-01). It locks after the first student.

## First deploy

1. In Supabase, give `academydost_app` and `academydost_owner` a login and a long random password each. They go in `DATABASE_URL` and `OWNER_DATABASE_URL`. `DIRECT_URL` is the database owner's connection, for setup only.
2. The tables are already in the Supabase project. Tell Prisma once, for each folder in `prisma/migrations`: `npx prisma migrate resolve --applied <folder>`
3. Make the owner's start link: `SITE_URL="https://..." npm run owner:new`

This code has its own repository and its own database. It shares nothing with the SkillTek Institute site.
