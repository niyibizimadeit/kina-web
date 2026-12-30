import { sql } from 'drizzle-orm'
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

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

/** Every player, guest or signed in. Guests get a name to show but do not own it. */
export const players = sqliteTable(
  'players',
  {
    id: text('id').primaryKey(),
    nickname: text('nickname').notNull(),
    /** true only once a signed-in player has claimed the name; unique when owned. */
    nicknameOwned: integer('nickname_owned', { mode: 'boolean' }).notNull().default(false),
    /** Google's fixed account id. Never an email. */
    googleSub: text('google_sub').unique(),
    character: text('character'),
    cardBack: text('card_back'),
    locale: text('locale').notNull().default('en'),
    theme: text('theme'),
    isPublic: integer('is_public', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    lastSeen: integer('last_seen', { mode: 'timestamp_ms' }).notNull(),
    banned: integer('banned', { mode: 'boolean' }).notNull().default(false),
  },
  (t) => [
    uniqueIndex('players_nickname_owned_unique')
      .on(sql`lower(${t.nickname})`)
      .where(sql`${t.nicknameOwned} = 1`),
  ],
)

/** One session per device. Only a hash of the cookie token is stored. */
export const sessions = sqliteTable('sessions', {
  tokenHash: text('token_hash').primaryKey(),
  playerId: text('player_id')
    .notNull()
    .references(() => players.id, { onDelete: 'cascade' }),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
})

/** Trivia questions. Nothing goes live without a source and a second person's check. */
export const questions = sqliteTable(
  'questions',
  {
    id: text('id').primaryKey(),
    theme: text('theme').notNull(),
    /** easy | medium | hard. */
    difficulty: text('difficulty').notNull(),
    textRw: text('text_rw').notNull(),
    textEn: text('text_en').notNull(),
    /** JSON arrays of 4 strings, same order in both languages. */
    optionsRw: text('options_rw').notNull(),
    optionsEn: text('options_en').notNull(),
    /** 0..3, the same index in both languages. */
    answer: integer('answer').notNull(),
    sourceUrl: text('source_url').notNull(),
    /** draft (to check) | approved | rejected. */
    status: text('status').notNull().default('draft'),
    reviewNote: text('review_note'),
    checkedBy: text('checked_by'),
    checkedAt: integer('checked_at', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [index('questions_status_idx').on(t.status), index('questions_theme_idx').on(t.theme)],
)

/** The 10 questions of one day (YYYY-MM-DD, Kigali), one rotating theme. */
export const dailySets = sqliteTable('daily_sets', {
  day: text('day').primaryKey(),
  theme: text('theme').notNull(),
  /** JSON array of 10 question ids. */
  questionIds: text('question_ids').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
})

/** One scored run a day per player. */
export const dailyRuns = sqliteTable(
  'daily_runs',
  {
    playerId: text('player_id').notNull(),
    day: text('day').notNull(),
    /** JSON: [{ questionId, choice, ms }] */
    answers: text('answers').notNull(),
    score: integer('score').notNull(),
    ms: integer('ms').notNull(),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.day] })],
)
