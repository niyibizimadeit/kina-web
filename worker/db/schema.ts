import { index, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'

/** Every limit, switch and timer in instructions.md, read by the whole app (admin edits these). */
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  /** JSON-encoded, so switches, numbers and objects share one shape. */
  value: text('value').notNull(),
  updatedBy: text('updated_by'),
  /** ISO-8601. */
  updatedAt: text('updated_at').notNull(),
})

/** One row per player per day (Kigali time). Counted into daily_totals every night. */
export const playerDays = sqliteTable(
  'player_days',
  {
    /** YYYY-MM-DD in Africa/Kigali. */
    day: text('day').notNull(),
    /** No FK: deleting an account erases the id here by hand (instructions.md §15). */
    playerId: text('player_id').notNull(),
    isNew: integer('is_new', { mode: 'boolean' }).notNull().default(false),
    /** ISO alpha-2 from the edge; never a city or an IP. */
    country: text('country'),
    /** First-touch source: whatsapp | instagram | tiktok | x | typed | other. */
    source: text('source'),
    /** phone | tablet | computer. */
    device: text('device'),
    /** rw | en. */
    language: text('language'),
    openedLink: integer('opened_link', { mode: 'boolean' }).notNull().default(false),
    started: integer('started', { mode: 'boolean' }).notNull().default(false),
    finished: integer('finished', { mode: 'boolean' }).notNull().default(false),
    shared: integer('shared', { mode: 'boolean' }).notNull().default(false),
    broughtFriend: integer('brought_friend', { mode: 'boolean' }).notNull().default(false),
    /** Games played that day, one counter per game. */
    trivia: integer('trivia').notNull().default(0),
    truthOrDare: integer('truth_or_dare').notNull().default(0),
    amagande: integer('amagande').notNull().default(0),
    impostor: integer('impostor').notNull().default(0),
    igisoro: integer('igisoro').notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.playerId] }),
    index('player_days_player_idx').on(t.playerId),
  ],
)
