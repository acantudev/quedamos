// lib/db/schema.ts
import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  point,
  primaryKey,
  pgEnum,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core'

// Standardized report reasons for moderator filtering
export const reportReasonEnum = pgEnum('report_reason', ['bad_language', 'spam', 'inappropriate', 'other'])

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  givenName: text('given_name').notNull(),
  lastname: text('lastname').notNull(),
  email: text('email').unique().notNull(),
  interests: text('interests').array().notNull(),
  location: point('location'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const venues = pgTable('venues', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  location: point('location').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const events = pgTable('events', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  seriesId: uuid('series_id'),
  venueId: uuid('venue_id').references(() => venues.id),
  title: text('title').notNull(),
  description: text('description').notNull(),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time').notNull(),
  maxCapacity: integer('max_capacity'),
  isPublic: boolean('is_public').default(true),
  isFlagged: boolean('is_flagged').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Explicitly typed the 't' parameter as Record<string, AnyPgColumn>
export const eventAttendees = pgTable(
  'event_attendees',
  {
    userId: uuid('user_id').references(() => users.id),
    eventId: uuid('event_id').references(() => events.id),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
  },
  (t: Record<string, AnyPgColumn>) => ({
    pk: primaryKey({ columns: [t.userId, t.eventId] }),
  })
)

export const reports = pgTable('reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  reporterId: uuid('reporter_id').references(() => users.id),
  reportedId: uuid('reported_id').references(() => users.id),
  reason: reportReasonEnum('reason').notNull(),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const eventMessages = pgTable('event_messages', {
  id: uuid('id').defaultRandom().primaryKey(),
  eventId: uuid('event_id')
    .references(() => events.id, { onDelete: 'cascade' })
    .notNull(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
})
