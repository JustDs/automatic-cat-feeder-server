import { defineConfig } from 'drizzle-kit'
import { config } from 'dotenv'

config({ path: '.env.local', override: true })

export default defineConfig({
  out: './migrations',
  schema: './src/lib/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
