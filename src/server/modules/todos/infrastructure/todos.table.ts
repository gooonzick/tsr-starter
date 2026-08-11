import {
  pgTable,
  text,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core'
import { user } from '@/server/shared/db/auth-schema'

export const todos = pgTable(
  'todos',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    completed: boolean('completed').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('todos_owner_id_idx').on(table.ownerId),
    // One todo title per owner. The repository maps the resulting 23505 to a
    // user-facing domain error (see todos-repository.drizzle.server.ts).
    uniqueIndex('todos_owner_title_unique').on(table.ownerId, table.title),
  ],
)
