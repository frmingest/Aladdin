# Railway setup runbook (2026-12-28)

How Aladdin was set up again on Railway on 27 and 28 December 2026 (#580), and how to repeat it.

Faiz made the changes in Railway; on 2026-12-28 `/health` answered and Faiz confirmed the holdings load.
**This repository is public.** No password, key or live address belongs in this file. The addresses are in Railway, under
each box's Settings, Networking.

## What runs where

Project `radiant-compassion`, Hobby plan ($5 a month).

| Box | What it is | Note |
|---|---|---|
| `Aladdin` | Backend | needs a public domain, or the website cannot reach it |
| `aladdin-web` | Website | needs a public domain |
| `aladdin-db` | Aladdin's Postgres | private address for the backend, public address for the PC worker |
| `content-adventure` and `Postgres` | Mr Market, paused as a project | **not Aladdin's; leave alone** |

The addresses used before 4 December no longer work.

## The one dangerous mistake

**Never point Aladdin's backend at Mr Market's database, or at any database that holds something else.**
On every start the backend runs `alembic upgrade head`. Migration `e5f6a7b8c9d0` empties every table in the
`public` schema except `alembic_version`. It is skipped only when the database already records it as applied.

Check a database before you use it. Run this from `backend/`; it only reads:

```
~/aladdin-venv/bin/python -c 'from sqlalchemy import inspect; from app.config.database import engine; t=set(inspect(engine).get_table_names()); print("OK: Aladdin" if {"holdings","analysis_worker_heartbeats"} <= t and "book_pages" not in t else "STOP: wrong database")'
```

`book_pages` is a table seen in Mr Market's database on 2026-12-27. An empty database also prints STOP; that is expected.
A brand-new database for the backend must have no tables at all.

## Setting it up

1. **Database.** Add a PostgreSQL database and rename it `aladdin-db`.
2. **Backend.** Add the GitHub repo `frmingest/Aladdin`. Leave Root Directory empty. Set the variables below, deploy,
   then use Settings, Networking, Generate Domain.
3. **Website.** Add the same repo again as `aladdin-web`, with Root Directory `/frontend`. Set its variables, deploy,
   and generate a domain on port 8080.
4. **Connect them.** Put the website's address in the backend's `CORS_ALLOWED_ORIGINS` and deploy the backend.

Backend variables (`Aladdin`):

```
RAILWAY_DOCKERFILE_PATH=backend/Dockerfile
ENVIRONMENT=production
DATABASE_URL=${{aladdin-db.DATABASE_URL}}
APP_AUTH_TOKEN=<long random password>
CORS_ALLOWED_ORIGINS=https://<website address>
OBJECT_STORAGE_PROVIDER=r2
OBJECT_STORAGE_REGION=auto
OBJECT_STORAGE_BUCKET=aladdin-documents
OBJECT_STORAGE_ENDPOINT_URL=<R2 endpoint, without the bucket name>
OBJECT_STORAGE_ACCESS_KEY_ID=<R2 access key>
OBJECT_STORAGE_SECRET_ACCESS_KEY=<R2 secret key>
GOOGLE_AI_STUDIO_API_KEY=<Gemini key>
FRED_API_KEY=<FRED key>
```

Website variables (`aladdin-web`). The first two are baked in when the site is built, so a change needs a new deploy:

```
VITE_API_BASE_URL=https://${{Aladdin.RAILWAY_PUBLIC_DOMAIN}}
VITE_API_KEY=${{Aladdin.APP_AUTH_TOKEN}}
PORT=8080
```

`Aladdin` and `aladdin-db` in the references are the box names. Rename a box and the references must follow.

## The worker on Faiz's PC (Nobara Linux)

The worker is what stores the price history the Siege pages need. Without it those holdings show "?".
`backend/.venv` in that folder was made on Windows and does not run on Linux, so a separate one is used:

```
sudo dnf install python3.12
cd "<your Aladdin folder>/backend"
python3.12 -m venv ~/aladdin-venv
~/aladdin-venv/bin/pip install -r requirements.txt
~/aladdin-venv/bin/python -m app.worker
```

- Python 3.12, because the pinned `psycopg2-binary` 2.9.9 has no ready-made package for newer versions.
- `backend/.env` needs `DATABASE_URL` set to the **public** address of `aladdin-db`, and `GOOGLE_AI_STUDIO_API_KEY`.
  Without that key the worker stops at start (tested 2026-12-28), because it builds the Gemini research provider first.
- Do not copy the `DATABASE_URL` from `.env` to Railway. Railway uses the private reference above.
- After a CSV import, new holdings have placeholder tickers made from their names. Set the Yahoo symbols on the Holdings
  page, then restart the worker. Otherwise it waits up to 6 hours before it fetches the Siege history again.

## When something breaks

| What you see | Likely cause | What to do |
|---|---|---|
| Backend crashes: `Could not parse SQLAlchemy URL from string ''` | `DATABASE_URL` is empty, usually because the database box has another name | Rename it `aladdin-db` or fix the reference |
| Backend crashes: `database "railwaypostgresql://..." does not exist` | The address was pasted twice | Clear the value and paste the reference once |
| Every page fails with a CORS error, and `/health` does not open either | The backend has no public address. Happened on 2026-12-28; why it disappeared is not known | Generate a domain on `Aladdin`, then redeploy `aladdin-web` |
| CORS errors, but `/health` opens | `CORS_ALLOWED_ORIGINS` does not match exactly | Use the website's address with `https://`, no `/` at the end, no quotes |
| Database password changed and the site stops loading | The backend still runs with the old one | Redeploy `Aladdin`, and update `.env` on the PC |
| A password shows up in a log or screenshot | | Regenerate it on `aladdin-db`, then as above |

## Daily check

The smoke test needs the repository variables `SMOKE_FRONTEND_URL` and `SMOKE_API_URL`, and the secret `SMOKE_API_KEY`
(the same value as `APP_AUTH_TOKEN`). Update both addresses whenever a domain changes.

## Still open

- Aladdin's data from before 4 December was not found on Railway. The database started empty.
- This is not the missing Supabase-to-Railway runbook (#437).
