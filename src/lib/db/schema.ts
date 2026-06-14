import { sql } from 'drizzle-orm'
import { pgTable, uuid, text, varchar, timestamp } from 'drizzle-orm/pg-core'

const timestamps = {
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').$onUpdate(() => sql`now()`),
}

export const devices = pgTable('devices', {
  id: uuid('id').primaryKey().default(sql`uuid_generate_v7()`),
  token: varchar('token', { length: 16 }).unique().notNull(),
  ...timestamps,
})

export const photos = pgTable('photos', {
  id: uuid('id').primaryKey().default(sql`uuid_generate_v7()`),
  deviceId: uuid('device_id').notNull().references(() => devices.id),
  url: text('url'),
  ...timestamps,
})
