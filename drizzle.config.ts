import { defineConfig } from 'drizzle-kit'

// DATABASE_URL must be set by the environment:
//   - local: package.json db:* scripts wrap with dotenv-cli (.env.local)
//   - CI / containers: the orchestrator injects DATABASE_URL
// Do not import `dotenv` here — it is a devDependency and is not present
// in a production (`--prod`) install.

export default defineConfig({
  out: './drizzle',
  schema: './src/server/shared/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
