
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

export const subjects = sqliteTable('subjects', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  subjectId: text('subject_id')
    .references(() => subjects.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  description: text('description'),
  deadline: integer('deadline'),
  priority: text('priority').notNull().default('medium'),
  status: text('status').notNull().default('pending'),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

export const notes = sqliteTable('notes', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  subjectId: text('subject_id')
    .references(() => subjects.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  content: text('content'),
  imageKey: text('image_key'),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

