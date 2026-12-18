import { sql, type SQL } from 'drizzle-orm'
import {
  bigserial,
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

/**
 * MERONIX DATA MODEL
 * ------------------------------------------------------------
 * Inquiries unify contact requests, consultation requests, project briefs and
 * assessment submissions under one table with a `type` discriminator and a
 * pipeline `status`, so every lead is triaged in one place. Rich structured
 * content (services, case studies) stores validated JSON documents alongside
 * the columns needed for querying. See docs/ARCHITECTURE.md#data-model.
 */

const bytea = customType<{ data: Buffer }>({
  dataType() {
    return 'bytea'
  },
})

const tsvector = customType<{ data: string }>({
  dataType() {
    return 'tsvector'
  },
})

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}

/* ---------------------------------- Auth --------------------------------- */

export const adminRole = pgEnum('admin_role', ['owner', 'editor', 'viewer'])

export const adminUsers = pgTable(
  'admin_users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull(),
    name: text('name').notNull(),
    passwordHash: text('password_hash').notNull(),
    role: adminRole('role').notNull().default('viewer'),
    isActive: boolean('is_active').notNull().default(true),
    failedLoginCount: integer('failed_login_count').notNull().default(0),
    lockedUntil: timestamp('locked_until', { withTimezone: true }),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex('admin_users_email_idx').on(sql`lower(${t.email})`)],
)

export const adminSessions = pgTable(
  'admin_sessions',
  {
    /** SHA-256 of the session token. The raw token only ever lives in the cookie. */
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => adminUsers.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
    userAgent: text('user_agent'),
  },
  (t) => [index('admin_sessions_user_idx').on(t.userId), index('admin_sessions_expires_idx').on(t.expiresAt)],
)

export const auditLog = pgTable(
  'audit_log',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    actorId: uuid('actor_id').references(() => adminUsers.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    entity: text('entity').notNull(),
    entityId: text('entity_id'),
    meta: jsonb('meta').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('audit_log_created_idx').on(t.createdAt), index('audit_log_entity_idx').on(t.entity, t.entityId)],
)

/* -------------------------------- Inquiries ------------------------------- */

export const inquiryType = pgEnum('inquiry_type', ['contact', 'consultation', 'project', 'assessment', 'assistant'])
export const inquiryStatus = pgEnum('inquiry_status', [
  'new',
  'in_review',
  'contacted',
  'qualified',
  'proposal',
  'won',
  'lost',
  'archived',
  'spam',
])

export type InquiryPayload = {
  brief?: Record<string, unknown>
  assessment?: { answers: Record<string, unknown>; summary: unknown }
  assistant?: { transcriptExcerpt: string }
  preferredTime?: { localTime: string; timeZone: string; istTime: string }
}

export const inquiries = pgTable(
  'inquiries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reference: text('reference').notNull(),
    type: inquiryType('type').notNull(),
    status: inquiryStatus('status').notNull().default('new'),
    name: text('name').notNull(),
    email: text('email').notNull(),
    company: text('company'),
    website: text('website'),
    country: text('country'),
    phone: text('phone'),
    serviceInterests: text('service_interests').array().notNull().default(sql`'{}'::text[]`),
    challenge: text('challenge'),
    message: text('message'),
    budgetRange: text('budget_range'),
    timeline: text('timeline'),
    timeZone: text('time_zone'),
    payload: jsonb('payload').$type<InquiryPayload>().notNull().default({}),
    consent: boolean('consent').notNull().default(false),
    marketingOptIn: boolean('marketing_opt_in').notNull().default(false),
    sourcePath: text('source_path'),
    referrerHost: text('referrer_host'),
    utm: jsonb('utm').$type<Record<string, string>>(),
    ipHash: text('ip_hash'),
    userAgent: text('user_agent'),
    assignedTo: uuid('assigned_to').references(() => adminUsers.id, { onDelete: 'set null' }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex('inquiries_reference_idx').on(t.reference),
    index('inquiries_status_created_idx').on(t.status, t.createdAt),
    index('inquiries_type_idx').on(t.type),
    index('inquiries_email_idx').on(sql`lower(${t.email})`),
    index('inquiries_created_idx').on(t.createdAt),
  ],
)

export const inquiryNotes = pgTable(
  'inquiry_notes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    inquiryId: uuid('inquiry_id')
      .notNull()
      .references(() => inquiries.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id').references(() => adminUsers.id, { onDelete: 'set null' }),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('inquiry_notes_inquiry_idx').on(t.inquiryId)],
)

/* ------------------------------- Newsletter ------------------------------- */

export const subscriberStatus = pgEnum('subscriber_status', ['pending', 'confirmed', 'unsubscribed'])

export const newsletterSubscribers = pgTable(
  'newsletter_subscribers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull(),
    status: subscriberStatus('status').notNull().default('pending'),
    tokenHash: text('token_hash'),
    source: text('source'),
    confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
    unsubscribedAt: timestamp('unsubscribed_at', { withTimezone: true }),
    ...timestamps,
  },
  (t) => [uniqueIndex('newsletter_email_idx').on(sql`lower(${t.email})`), index('newsletter_token_idx').on(t.tokenHash)],
)

/* --------------------------------- Content -------------------------------- */

export const contentStatus = pgEnum('content_status', ['draft', 'published', 'archived'])

export const services = pgTable(
  'services',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    status: contentStatus('status').notNull().default('published'),
    /** Full validated `Service` document (see src/lib/content/schemas.ts). */
    document: jsonb('document').notNull(),
    updatedBy: uuid('updated_by').references(() => adminUsers.id, { onDelete: 'set null' }),
    ...timestamps,
  },
  (t) => [uniqueIndex('services_slug_idx').on(t.slug), index('services_order_idx').on(t.sortOrder)],
)

export const categories = pgTable(
  'categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (t) => [uniqueIndex('categories_slug_idx').on(t.slug)],
)

export const authors = pgTable(
  'authors',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    role: text('role').notNull().default(''),
    bio: text('bio').notNull().default(''),
    avatarMediaId: uuid('avatar_media_id'),
  },
  (t) => [uniqueIndex('authors_slug_idx').on(t.slug)],
)

export const media = pgTable(
  'media',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    storageKey: text('storage_key').notNull(),
    originalName: text('original_name').notNull(),
    mime: text('mime').notNull(),
    size: integer('size').notNull(),
    width: integer('width'),
    height: integer('height'),
    alt: text('alt').notNull(),
    createdBy: uuid('created_by').references(() => adminUsers.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('media_key_idx').on(t.storageKey), index('media_created_idx').on(t.createdAt)],
)

/**
 * Upload bytes live in Postgres so media works on any host, including
 * serverless platforms without a persistent disk. Uploads are capped at
 * 5 MB (see src/server/media.ts); put a CDN in front for heavy traffic.
 */
export const mediaBlobs = pgTable('media_blobs', {
  mediaId: uuid('media_id')
    .primaryKey()
    .references(() => media.id, { onDelete: 'cascade' }),
  data: bytea('data').notNull(),
})

export const articles = pgTable(
  'articles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    excerpt: text('excerpt').notNull(),
    body: text('body').notNull(),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'restrict' }),
    authorId: uuid('author_id')
      .notNull()
      .references(() => authors.id, { onDelete: 'restrict' }),
    tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
    status: contentStatus('status').notNull().default('draft'),
    coverImage: text('cover_image'),
    coverAlt: text('cover_alt'),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    readingMinutes: integer('reading_minutes').notNull().default(1),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    search: tsvector('search').generatedAlwaysAs(
      (): SQL =>
        sql`setweight(to_tsvector('english', coalesce(${articles.title}, '')), 'A') || setweight(to_tsvector('english', coalesce(${articles.excerpt}, '')), 'B') || setweight(to_tsvector('english', coalesce(${articles.body}, '')), 'C')`,
    ),
    updatedBy: uuid('updated_by').references(() => adminUsers.id, { onDelete: 'set null' }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex('articles_slug_idx').on(t.slug),
    index('articles_status_published_idx').on(t.status, t.publishedAt),
    index('articles_category_idx').on(t.categoryId),
    index('articles_search_idx').using('gin', t.search),
  ],
)

export const caseStudies = pgTable(
  'case_studies',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull(),
    clientName: text('client_name').notNull(),
    industry: text('industry').notNull(),
    isDemo: boolean('is_demo').notNull().default(false),
    status: contentStatus('status').notNull().default('draft'),
    sortOrder: integer('sort_order').notNull().default(0),
    /** Full validated `CaseStudy` document. */
    document: jsonb('document').notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    updatedBy: uuid('updated_by').references(() => adminUsers.id, { onDelete: 'set null' }),
    ...timestamps,
  },
  (t) => [uniqueIndex('case_studies_slug_idx').on(t.slug), index('case_studies_status_idx').on(t.status, t.sortOrder)],
)

/* ----------------------------- Site settings ------------------------------ */

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedBy: uuid('updated_by').references(() => adminUsers.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

/* -------------------------------- Analytics ------------------------------- */

/**
 * Privacy-conscious, cookie-free analytics. No IP addresses, no user IDs and
 * no cross-site identifiers are stored. See docs/SECURITY.md#analytics.
 */
export const analyticsEvents = pgTable(
  'analytics_events',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    name: text('name').notNull(),
    path: text('path').notNull(),
    referrerHost: text('referrer_host'),
    country: text('country'),
    device: text('device'),
    props: jsonb('props').$type<Record<string, string | number | boolean>>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('analytics_name_created_idx').on(t.name, t.createdAt), index('analytics_created_idx').on(t.createdAt)],
)

/** Fixed-window rate limit counters, used when a database is configured (works across instances). */
export const rateLimits = pgTable(
  'rate_limits',
  {
    key: text('key').notNull(),
    windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
    count: integer('count').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
)

export type AdminUser = typeof adminUsers.$inferSelect
export type Inquiry = typeof inquiries.$inferSelect
export type NewInquiry = typeof inquiries.$inferInsert
export type ArticleRow = typeof articles.$inferSelect
export type MediaRow = typeof media.$inferSelect
