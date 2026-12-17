import { defineConfig } from 'drizzle-kit';

// `pnpm db:generate` reads the schema and writes SQL to ./migrations. It needs no
// database connection. Never edit a migration after it is merged.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema/index.ts',
  out: './migrations',
  casing: 'snake_case',
  strict: true,
  verbose: true,
});
