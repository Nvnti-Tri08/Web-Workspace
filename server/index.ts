// Mengimpor Hono untuk membuat aplikasi backend
import { Hono } from 'hono'

// Mengimpor fungsi untuk membandingkan dan menggabungkan kondisi
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk mengelola cookie
import { getCookie, setCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from './db'

// Mengimpor tabel pengguna, session, dan subjects
import { users, sessions, subjects } from './db/schema'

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

// Menangani proses registrasi pengguna
app.post('/api/register', async (c) => {
  // Mengambil data dari form registrasi
  const body = await c.req.json<{
    name: string
    email: string
    password: string
  }>()

  const { name, email, password } = body

  // Memeriksa kelengkapan data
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

  // Membuat koneksi ke database
  const db = createDb(c.env.DB)

  // Mencari akun dengan email yang sama
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  // Menolak registrasi jika email sudah digunakan
  if (existingUser.length > 0) {
    return c.json(
      { pesan: 'Email sudah terdaftar.' },
      409,
    )
  }

  // Mengubah password menjadi hash
  const hashedPassword = await hashPassword(password)

  // Menyimpan pengguna baru ke database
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
  // Mengambil email dan password dari form login
  const body = await c.req.json<{
    email: string
    password: string
  }>()

  const { email, password } = body

  // Memeriksa kelengkapan data login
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

  const user = result[0]

  // Memeriksa apakah akun ditemukan
  if (!user) {
    return c.json(
      { pesan: 'Email atau password salah.' },
      401,
    )
  }

  // Memeriksa kecocokan password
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

  // Membuat ID session secara acak
  const sessionId = crypto.randomUUID()

  // Menentukan masa berlaku session selama 7 hari
  const expiresAt =
    Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7

  // Menyimpan session pengguna ke database
  await db.insert(sessions).values({
    id: sessionId,
    userId: user.id,
    expiresAt,
  })

  // Mengirim cookie session ke browser
  setCookie(c, 'study-planner-session', sessionId, {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })

  // Mengirim informasi pengguna jika login berhasil
  return c.json({
    pesan: 'Login berhasil.',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  })
})

// Memeriksa session pengguna yang sedang login
app.get('/api/me', async (c) => {
  // Membaca ID session dari cookie browser
  const sessionId = getCookie(c, 'study-planner-session')

  // Menolak permintaan jika cookie tidak tersedia
  if (!sessionId) {
    return c.json(
      { pesan: 'Silakan login terlebih dahulu.' },
      401,
    )
  }

  // Membuat koneksi ke database
  const db = createDb(c.env.DB)

  // Mencari session berdasarkan ID cookie
  const result = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  const session = result[0]

  // Menolak permintaan jika session tidak ditemukan
  if (!session) {
    return c.json(
      { pesan: 'Session tidak valid.' },
      401,
    )
  }

  // Memeriksa apakah session sudah kedaluwarsa
  if (session.expiresAt <= Math.floor(Date.now() / 1000)) {
    // Menghapus session yang sudah kedaluwarsa
    await db
      .delete(sessions)
      .where(eq(sessions.id, sessionId))

    // Menghapus cookie session dari browser
    setCookie(c, 'study-planner-session', '', {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 0,
    })

    return c.json(
      { pesan: 'Session sudah kedaluwarsa.' },
      401,
    )
  }

  // Mencari pengguna berdasarkan pemilik session
  const userResult = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1)

  const user = userResult[0]

  // Memeriksa apakah akun pengguna masih tersedia
  if (!user) {
    return c.json(
      { pesan: 'Pengguna tidak ditemukan.' },
      401,
    )
  }

  // Mengirim informasi pengguna yang sedang login
  return c.json({
    pesan: 'Session valid.',
    user,
  })
})

// Mengambil daftar mata kuliah milik pengguna yang sedang login
app.get('/api/subjects', async (c) => {
  // Membaca ID session dari cookie browser
  const sessionId = getCookie(c, 'study-planner-session')

  // Memeriksa ketersediaan session
  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  // Membuat koneksi database
  const db = createDb(c.env.DB)

  // Mencari session pengguna
  const sessionResult = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  const session = sessionResult[0]

  // Memeriksa validitas dan masa berlaku session
  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil mata kuliah berdasarkan pemiliknya
  const result = await db
    .select()
    .from(subjects)
    .where(eq(subjects.userId, session.userId))

  // Mengirim daftar mata kuliah ke frontend
  return c.json({
    pesan: 'Daftar mata kuliah berhasil diambil.',
    subjects: result,
  })
})

// Menambahkan mata kuliah baru
app.post('/api/subjects', async (c) => {
  // Membaca ID session dari cookie browser
  const sessionId = getCookie(c, 'study-planner-session')

  // Memeriksa ketersediaan session
  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  // Membuat koneksi database
  const db = createDb(c.env.DB)

  // Mencari session pengguna
  const sessionResult = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  const session = sessionResult[0]

  // Memeriksa validitas dan masa berlaku session
  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil data mata kuliah dari frontend
  const body = await c.req.json<{
    name: string
    description?: string
  }>()

  // Menghapus spasi berlebih dari input
  const name = body.name?.trim()
  const description = body.description?.trim() || null

  // Memeriksa nama mata kuliah
  if (!name) {
    return c.json({ pesan: 'Nama mata kuliah harus diisi.' }, 400)
  }

  // Menyimpan mata kuliah ke database
  const newSubject = {
    id: crypto.randomUUID(),
    userId: session.userId,
    name,
    description,
  }

  await db.insert(subjects).values(newSubject)

  // Mengirim hasil penyimpanan
  return c.json({
    pesan: 'Mata kuliah berhasil ditambahkan.',
    subject: newSubject,
  }, 201)
})


// Mengedit mata kuliah berdasarkan ID
app.put('/api/subjects/:id', async (c) => {
  // Membaca ID session dari cookie browser
  const sessionId = getCookie(c, 'study-planner-session')

  // Memeriksa ketersediaan session
  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  // Membuat koneksi database
  const db = createDb(c.env.DB)

  // Mencari session pengguna
  const sessionResult = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  const session = sessionResult[0]

  // Memeriksa validitas session
  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil ID mata kuliah dari URL
  const subjectId = c.req.param('id')

  // Mengambil data perubahan dari frontend
  const body = await c.req.json<{
    name: string
    description?: string
  }>()

  // Membersihkan data yang diterima
  const name = body.name?.trim()
  const description = body.description?.trim() || null

  // Memeriksa nama mata kuliah
  if (!name) {
    return c.json({ pesan: 'Nama mata kuliah harus diisi.' }, 400)
  }

  // Memeriksa apakah mata kuliah milik pengguna
  const existingSubject = await db
    .select()
    .from(subjects)
    .where(
      and(
        eq(subjects.id, subjectId),
        eq(subjects.userId, session.userId),
      ),
    )
    .limit(1)

  // Menolak perubahan jika mata kuliah tidak ditemukan
  if (existingSubject.length === 0) {
    return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
  }

  // Memperbarui data mata kuliah
  await db
    .update(subjects)
    .set({
      name,
      description,
    })
    .where(eq(subjects.id, subjectId))

  // Mengirim pesan jika perubahan berhasil
  return c.json({
    pesan: 'Mata kuliah berhasil diperbarui.',
  })
})

// Menghapus mata kuliah berdasarkan ID
app.delete('/api/subjects/:id', async (c) => {
  // Membaca ID session dari cookie browser
  const sessionId = getCookie(c, 'study-planner-session')

  // Memeriksa ketersediaan session
  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  // Membuat koneksi database
  const db = createDb(c.env.DB)

  // Mencari session pengguna
  const sessionResult = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  const session = sessionResult[0]

  // Memeriksa validitas session
  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil ID mata kuliah dari URL
  const subjectId = c.req.param('id')

  // Memeriksa kepemilikan mata kuliah
  const existingSubject = await db
    .select()
    .from(subjects)
    .where(
      and(
        eq(subjects.id, subjectId),
        eq(subjects.userId, session.userId),
      ),
    )
    .limit(1)

  // Menolak penghapusan jika mata kuliah tidak ditemukan
  if (existingSubject.length === 0) {
    return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
  }

  // Menghapus mata kuliah dari database
  await db
    .delete(subjects)
    .where(eq(subjects.id, subjectId))

  // Mengirim pesan jika penghapusan berhasil
  return c.json({
    pesan: 'Mata kuliah berhasil dihapus.',
  })
})

// Menjadikan aplikasi Hono sebagai backend Cloudflare Worker
export default app
