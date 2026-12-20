// Mengimpor Hono untuk membuat backend
import { Hono } from 'hono'

// Mengimpor fungsi untuk membandingkan data
import { eq } from 'drizzle-orm'

// Mengimpor koneksi database dan tabel pengguna
import { createDb } from './db'
import { users } from './db/schema'

// Mengimpor fungsi untuk mengelola password
import { hashPassword, verifyPassword } from './auth'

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

// Menangani proses registrasi pengguna
app.post('/api/register', async (c) => {
  // Mengambil data yang dikirim dari halaman registrasi
  const body = await c.req.json<{
    name: string
    email: string
    password: string
  }>()

  // Mengambil data nama, email, dan password
  const { name, email, password } = body

  // Memeriksa apakah semua data sudah diisi
  if (!name || !email || !password) {
    return c.json(
      { pesan: 'Semua data harus diisi.' },
      400,
    )
  }

  // Memeriksa format email sederhana
  if (!email.includes('@') || !email.includes('.')) {
    return c.json(
      { pesan: 'Format email tidak valid.' },
      400,
    )
  }

  // Membuat koneksi ke database menggunakan Drizzle
  const db = createDb(c.env.DB)

  // Mencari pengguna berdasarkan email
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  // Memeriksa apakah email sudah digunakan
  if (existingUser.length > 0) {
    return c.json(
      { pesan: 'Email sudah terdaftar.' },
      409,
    )
  }
  
  // Mengubah password menjadi hash sebelum disimpan
  const hashedPassword = await hashPassword(password)

  // Menyimpan data pengguna baru ke database
  await db.insert(users).values({
    id: crypto.randomUUID(),
    name,
    email,
    password: hashedPassword,
  })

  // Mengirim pesan jika registrasi berhasil
  return c.json(
    { pesan: 'Registrasi berhasil.' },
    201,
  )
})

// Menangani proses login pengguna
app.post('/api/login', async (c) => {
  // Mengambil email dan password dari halaman login
  const body = await c.req.json<{
    email: string
    password: string
  }>()

  const { email, password } = body

  // Memeriksa apakah email dan password sudah diisi
  if (!email || !password) {
    return c.json(
      { pesan: 'Email dan password harus diisi.' },
      400,
    )
  }

  // Membuat koneksi ke database
  const db = createDb(c.env.DB)

  // Mencari akun berdasarkan email
  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  // Memeriksa apakah akun ditemukan
  const user = result[0]

  if (!user) {
    return c.json(
      { pesan: 'Email atau password salah.' },
      401,
    )
  }

  // Memeriksa kecocokan password dengan hash di database
  const passwordMatch = await verifyPassword(
    password,
    user.password,
  )

  // Menolak login jika password tidak cocok
  if (!passwordMatch) {
    return c.json(
      { pesan: 'Email atau password salah.' },
      401,
    )
  }

  // Mengirim data pengguna jika login berhasil
  return c.json({
    pesan: 'Login berhasil.',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  })
})

// Menjadikan aplikasi Hono sebagai backend yang digunakan Cloudflare Worker
export default app
