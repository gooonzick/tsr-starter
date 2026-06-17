import { pgTable, text, numeric, timestamp, index } from 'drizzle-orm/pg-core'
import { user } from '@/server/shared/db/auth-schema'

// Drizzle table for the deals module. Lives in `infrastructure` because it is a
// concrete persistence detail. `ownerId` references the better-auth `user`
// table (the single source of identity).
//
// `amount` is `numeric` (exact, no float drift). postgres-js / node-postgres
// return numeric columns as strings, so the repository maps to/from `number`
// at the boundary.
export const deals = pgTable(
  'deals',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    amount: numeric('amount').notNull(),
    stage: text('stage').notNull().default('lead'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('deals_owner_id_idx').on(table.ownerId)],
)
