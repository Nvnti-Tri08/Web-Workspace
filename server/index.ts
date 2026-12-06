
import { Hono } from 'hono'

// Membuat aplikasi backend menggunakan Hono
const app = new Hono<{ Bindings: Env }>()

// Mengecek apakah backend sudah berjalan
app.get('/api/hello', (c) => {
  return c.json({
    pesan: 'Halo! Backend Study Planner berhasil berjalan.',
  })
})

// Mengecek apakah backend sudah terhubung dengan database D1
app.get('/api/db-check', async (c) => {
  // Menjalankan perintah SQL sederhana untuk mengecek database
  const result = await c.env.DB
    .prepare('SELECT 1 AS angka')
    .first<{ angka: number }>()

  // Mengirim hasil pengecekan dalam bentuk JSON
  return c.json({
    pesan: 'Koneksi D1 berhasil!',
    hasil: result?.angka,
  })
})

// Menjadikan aplikasi Hono sebagai backend yang digunakan Cloudflare Worker
export default app
