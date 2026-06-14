
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'

import * as schema from './schema'
import { relations } from './relations'
export { schema, relations }

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})
export const db = drizzle({
  relations,
  client: pool,
})
