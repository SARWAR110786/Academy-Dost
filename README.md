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

The app must connect as `academydost_app`, never as `postgres`: the owner can skip the rules.

## First deploy

1. In Supabase, give `academydost_app` a login and a long random password. Put it in `DATABASE_URL`. `DIRECT_URL` is the owner's connection, for setup only.
2. The tables are already in the Supabase project. Tell Prisma once: `npx prisma migrate resolve --applied 20261224000000_init` and `npx prisma migrate resolve --applied 20261224020000_lookup_indexes`
3. Open an institute: `INSTITUTE_NAME="..." INSTITUTE_SLUG="..." ADMIN_EMAIL="..." ADMIN_PASSWORD="..." npm run institute:new`

This code has its own repository and its own database. It shares nothing with the SkillTek Institute site.
