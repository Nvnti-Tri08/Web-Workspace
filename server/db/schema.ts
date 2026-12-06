import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

// Tabel untuk menyimpan data pengguna
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

// Tabel untuk menyimpan mata kuliah milik pengguna
export const subjects = sqliteTable('subjects', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    // Menghubungkan mata kuliah dengan pemiliknya
    .references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

// Tabel untuk menyimpan tugas kuliah
export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    // Setiap tugas dimiliki oleh satu pengguna
    .references(() => users.id, { onDelete: 'cascade' }),
  subjectId: text('subject_id')
    // Tugas bisa dihubungkan dengan mata kuliah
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

// Tabel untuk menyimpan catatan dan informasi foto
export const notes = sqliteTable('notes', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    // Catatan juga memiliki pemilik
    .references(() => users.id, { onDelete: 'cascade' }),
  subjectId: text('subject_id')
    // Catatan bisa dikelompokkan berdasarkan mata kuliah
    .references(() => subjects.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  content: text('content'),
  imageKey: text('image_key'),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})
