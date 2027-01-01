// Mengimpor Hono untuk membuat aplikasi backend
import { Hono } from 'hono'

// Mengimpor koneksi database
import { createDb } from './db'

// Mengimpor route autentikasi
import authRoutes from './routes/auth'

// Mengimpor route mata kuliah
import subjectRoutes from './routes/subjects'

// Mengimpor route catatan dan foto
import noteRoutes from './routes/notes'

// Mengimpor route jadwal belajar
import scheduleRoutes from './routes/schedules'

// Mengimpor route jadwal kuliah
import courseScheduleRoutes from './routes/course-schedules'

// Mengimpor route tugas
import taskRoutes from './routes/tasks'

// Membuat aplikasi backend menggunakan Hono
const app = new Hono<{ Bindings: Env }>()

// Menghubungkan route autentikasi
app.route('/', authRoutes)

// Menghubungkan route mata kuliah
app.route('/', subjectRoutes)

// Menghubungkan route catatan dan foto
app.route('/', noteRoutes)

// Menghubungkan route jadwal belajar
app.route('/', scheduleRoutes)

// Menghubungkan route jadwal kuliah
app.route('/', courseScheduleRoutes)

// Menghubungkan route tugas
app.route('/', taskRoutes)

// Mengecek apakah backend sudah berjalan 
app.get('/api/hello', (c) => {
  return c.json({
    pesan: 'Halo! Backend Study Planner berhasil berjalan.',
  })
})

// Mengecek koneksi database D1
app.get('/api/db-check', async (c) => {
  // Menjalankan perintah SQL sederhana
  const result = await c.env.DB
    .prepare('SELECT 1 AS angka')
    .first<{ angka: number }>()

  // Mengirim hasil pengecekan database
  return c.json({
    pesan: 'Koneksi D1 berhasil!',
    hasil: result?.angka,
  })
})

// Menjadikan aplikasi Hono sebagai backend Cloudflare Worker
export default app