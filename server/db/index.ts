// Mengimpor Drizzle ORM
import { drizzle } from 'drizzle-orm/d1'

// Mengimpor struktur tabel database
import * as schema from './schema'

// Membuat koneksi Drizzle dengan database D1
export function createDb(d1: D1Database) {
  return drizzle(d1, { schema })
}