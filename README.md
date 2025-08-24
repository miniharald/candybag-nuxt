
# Godispåsen (Candybag)

Godispåsen (workname: Candybag) is an educational web app for children, focused on playful learning in math, spelling, and reading. The app features interactive games, progress tracking, and a modern, accessible UI. Built for Swedish schools, but easily adaptable for other languages and regions.

## Tech Stack

- **Nuxt.js** (Vue 3, TypeScript) — frontend framework
- **Pinia** — state management
- **Tailwind CSS** — styling
- **PrimeVue** — UI components
- **Prisma** — ORM for database
- **Firebase** — authentication
- **Node.js** — backend API
- **Vitest** — testing

## Utilities & Structure

- **Composables**: Shared logic for games, math operations, drag-and-drop, points, navigation, etc.
- **Pinia Stores**: Centralized state and API calls for games, user, etc.
- **Prisma Seeds**: All seed data/scripts are in `prisma/seeds/` and run via `prisma/seed.ts`.
- **Scripts**: Utility scripts for seeding, migration, and checks in `/scripts` and `/prisma/seeds`.

## Installation

Clone the repo and install dependencies:

```bash
git clone https://github.com/MiniHarald/candybag-nuxt.git
cd candybag-nuxt
npm install
```

## Running Locally

Start the development server:

```bash
npm run dev
```

App will be available at `http://localhost:3000`


## Database

- **Tech:** Uses MariaDB managed via Prisma ORM.
- **Schema:** All models and relations are defined in `prisma/schema.prisma`.
- **Migrations:** Run with Prisma migration commands (`npx prisma migrate dev`).
- **Seeding:** All seed scripts and data are in `prisma/seeds/`, run via `prisma/seed.ts`:

```bash
npx ts-node prisma/seed.ts
```

You can customize or extend the seed data by editing files in `prisma/seeds/`.

## Building for Production

```bash
npm run build
npm run preview
```

## More Info

See the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) and [deployment docs](https://nuxt.com/docs/getting-started/deployment) for advanced usage.
