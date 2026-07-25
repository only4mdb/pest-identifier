import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    'DATABASE_URL is not set. Copy .env.example to .env before running migrations.',
  );
}

export default defineConfig({
  dialect: 'postgresql',
  // Tables are owned by the bounded context that uses them, not by a central
  // schema file, so this is a glob rather than a single path.
  schema: './src/modules/**/infrastructure/persistence/*.schema.ts',
  out: './drizzle',
  dbCredentials: { url: databaseUrl },
  strict: true,
  verbose: true,
});
