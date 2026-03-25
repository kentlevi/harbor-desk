# AEGIS Command Center

## Setup

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env` and set at least:

```bash
AUTH_SECRET="replace-with-a-long-random-secret"
DATABASE_URL="file:./prisma/dev.db"
SEED_ADMIN_USERNAME="admin"
SEED_ADMIN_PASSWORD="choose-a-password"
```

Seed users are optional. If no `SEED_*` variables are set, the app will start without provisioning demo accounts.

## Development Server

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

## Production

Build the application for production:

```bash
npm run build
```

Locally preview production build:

```bash
npm run preview
```
