import { pgTable, uniqueIndex, text, integer, boolean, timestamp, jsonb, real, date } from 'drizzle-orm/pg-core';

export const organisations = pgTable('organisations', {
  id: text('id').primaryKey(),
  orgId: text('org_id').notNull().unique(),
  name: text('name').notNull(),
  settings: jsonb('settings').$type<Record<string, unknown>>().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  orgId: text('org_id').notNull(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('viewer'),
  refreshTokens: jsonb('refresh_tokens').$type<any[]>().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const ports = pgTable('ports', {
  code: text('code').primaryKey(),
  name: text('name').notNull(),
  country: text('country'),
  lat: real('lat'),
  lng: real('lng'),
  congestion: real('congestion').default(0),
  eastCoast: boolean('east_coast').default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const vessels = pgTable('vessels', {
  id: text('id').notNull(),
  orgId: text('org_id').notNull(),
  vessel: text('vessel'),
  service: text('service'),
  from: text('from_port'),
  to: text('to_port'),
  departure: timestamp('departure', { withTimezone: true }),
  arrival: timestamp('arrival', { withTimezone: true }),
  capacityTonnes: integer('capacity_tonnes'),
  bookedTonnes: integer('booked_tonnes').default(0),
  reservedTonnes: integer('reserved_tonnes').default(0),
  freightPerTonne: integer('freight_per_tonne'),
  delayDays: integer('delay_days').default(0),
  status: text('status').default('scheduled'),
  isCutOff: boolean('is_cut_off').default(false),
  seed: boolean('seed').default(false),
  capacityConfidence: jsonb('capacity_confidence').$type<any>().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
}, t => [uniqueIndex('vessels_org_id_unique').on(t.orgId, t.id)]);

export const shipments = pgTable('shipments', {
  id: text('id').notNull(),
  orgId: text('org_id').notNull(),
  bookingId: text('booking_id').notNull(),
  sailingId: text('sailing_id').notNull(),
  origin: text('origin'),
  destination: text('destination'),
  cargoTonnes: integer('cargo_tonnes').notNull(),
  cargoType: text('cargo_type'),
  priority: text('priority').default('standard'),
  cutOff: timestamp('cut_off', { withTimezone: true }),
  freightPerTonne: integer('freight_per_tonne'),
  storagePerDay: integer('storage_per_day'),
  demurragePerDay: integer('demurrage_per_day'),
  contractPenaltyPerDay: integer('contract_penalty_per_day'),
  slaGraceDays: integer('sla_grace_days'),
  status: text('status').default('booked'),
  rollCount: integer('roll_count').default(0),
  lastRolledEvent: text('last_rolled_event'),
  recoveryOptions: jsonb('recovery_options').$type<any[]>().default([]),
  cards: jsonb('cards').$type<any[]>().default([]),
  source: text('source').default('seed'),
  seed: boolean('seed').default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
}, t => [uniqueIndex('shipments_org_id_unique').on(t.orgId, t.id)]);

export const requests = pgTable('requests', {
  id: text('id').notNull(),
  orgId: text('org_id').notNull(),
  type: text('type').notNull(),
  title: text('title').notNull(),
  detail: text('detail'),
  tonnes: integer('tonnes'),
  sailingId: text('sailing_id'),
  status: text('status').default('pending'),
  cost: integer('cost'),
  seed: boolean('seed').default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
}, t => [uniqueIndex('requests_org_id_unique').on(t.orgId, t.id)]);

export const state = pgTable('state', {
  key: text('key').primaryKey(),
  value: jsonb('value').$type<any>().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});