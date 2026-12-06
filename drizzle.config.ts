import { defineConfig } from 'drizzle-kit'

// Pengaturan Drizzle Kit untuk mengelola database
export default defineConfig({
  // Lokasi file yang berisi rancangan tabel database
  schema: './server/db/schema.ts',

  // Tempat menyimpan file SQL hasil migrasi
  out: './server/db/migrations',

  // Database yang digunakan adalah SQLite (Cloudflare D1 menggunakan SQLite)
  dialect: 'sqlite',
})
