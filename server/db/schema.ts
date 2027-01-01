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

// Tabel untuk menyimpan catatan mata kuliah
export const notes = sqliteTable('notes', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    // Catatan memiliki pemilik
    .references(() => users.id, { onDelete: 'cascade' }),
  subjectId: text('subject_id')
    .notNull()
    // Setiap catatan wajib terhubung dengan mata kuliah
    .references(() => subjects.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  content: text('content'),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

// Tabel untuk menyimpan banyak foto dalam satu catatan
export const notePhotos = sqliteTable('note_photos', {
  id: text('id').primaryKey(),
  noteId: text('note_id')
    .notNull()
    // Foto terhubung dengan catatan
    .references(() => notes.id, { onDelete: 'cascade' }),
  imageKey: text('image_key').notNull(),
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

// Tabel untuk menyimpan sesi login pengguna
export const sessions = sqliteTable('sessions', {
  // Menyimpan ID session yang dibuat secara acak
  id: text('id').primaryKey(),

  // Menghubungkan session dengan pemilik akun
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),

  // Menyimpan waktu berakhirnya session
  expiresAt: integer('expires_at').notNull(),

  // Menyimpan waktu pembuatan session
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

// Tabel untuk menyimpan jadwal belajar pengguna
export const studySchedules = sqliteTable('study_schedules', {
  // ID unik untuk setiap jadwal
  id: text('id').primaryKey(),

  // Menghubungkan jadwal dengan pemiliknya
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),

  // Mata kuliah bersifat opsional
  subjectId: text('subject_id')
    .references(() => subjects.id, { onDelete: 'set null' }),

  // Nama kegiatan belajar
  title: text('title').notNull(),

  // Tanggal pelaksanaan jadwal
  studyDate: text('study_date').notNull(),

  // Waktu mulai dan selesai belajar
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),

  // Materi atau target belajar
  description: text('description'),

  // Status jadwal belajar
  status: text('status').notNull().default('pending'),

  // Waktu jadwal dibuat
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})

// Tabel untuk menyimpan jadwal kuliah pengguna
export const courseSchedules = sqliteTable('course_schedules', {
  // ID unik setiap jadwal kuliah
  id: text('id').primaryKey(),

  // Menghubungkan jadwal dengan pemilik akun
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),

  // Nama mata kuliah
  name: text('name').notNull(),

  // Hari pelaksanaan kuliah
  dayOfWeek: text('day_of_week').notNull(),

  // Waktu mulai dan selesai kuliah
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),

  // Ruangan kuliah
  room: text('room'),

  // Nama dosen pengampu
  lecturer: text('lecturer'),

  // Waktu jadwal dibuat
  createdAt: integer('created_at')
    .notNull()
    .default(sql`(unixepoch())`),
})