# Stats2Econo

Website, student dashboard and admin panel for Stats2Econo courses.

- **Next.js 16** (App Router), runs as a Node.js server
- **PostgreSQL** via `pg` (`lib/db.ts`), schema in `db/migrations/`
- **Google sign-in** (OAuth 2.0 + PKCE) with database-backed sessions (`lib/google.ts`, `lib/session.ts`)
- **Razorpay** payments and webhooks (`lib/razorpay.ts`, `lib/payments.ts`)
- **Course files** stored on local disk (`lib/storage.ts`), downloads checked against enrollment

## Local development

Requirements: Node.js 20.9+ and PostgreSQL 13+.

```bash
npm install
cp .env.example .env.local      # then fill in the values
createdb stats2econo            # or create it however you like
npm run db:migrate              # create tables
npm run db:seed                 # optional: starter courses
npm run dev
```

Open http://localhost:3000.

For Google sign-in locally, add `http://localhost:3000/auth/callback` as an authorized redirect URI
on your OAuth client in Google Cloud Console.

To make yourself an admin, sign in once, then:

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply new files in `db/migrations/` (tracked in `schema_migrations`) |
| `npm run db:seed` | Insert the starter courses from `db/seed.sql` |

Schema changes: add a new numbered file such as `db/migrations/0002_something.sql`, never edit one that has already run.

## Deployment

See **[DEPLOY.md](DEPLOY.md)** for hosting on an Ubuntu VM (systemd, nginx, HTTPS, backups).
