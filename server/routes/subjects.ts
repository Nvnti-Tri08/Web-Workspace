// Mengimpor Hono untuk membuat route API
import { Hono } from 'hono'

// Mengimpor fungsi untuk kondisi database
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk membaca cookie
import { getCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from '../db'

// Mengimpor tabel mata kuliah dan session
import { subjects, sessions } from '../db/schema'

// Membuat route khusus mata kuliah
const subjectRoutes = new Hono<{ Bindings: Env }>()

// Mengambil daftar mata kuliah pengguna
subjectRoutes.get('/api/subjects', async (c) => {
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
subjectRoutes.post('/api/subjects', async (c) => {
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

  // Menyiapkan data mata kuliah baru
  const newSubject = {
    id: crypto.randomUUID(),
    userId: session.userId,
    name,
    description,
  }

  // Menyimpan mata kuliah ke database
  await db.insert(subjects).values(newSubject)

  // Mengirim hasil penyimpanan
  return c.json({
    pesan: 'Mata kuliah berhasil ditambahkan.',
    subject: newSubject,
  }, 201)
})

// Mengedit mata kuliah berdasarkan ID
subjectRoutes.put('/api/subjects/:id', async (c) => {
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
subjectRoutes.delete('/api/subjects/:id', async (c) => {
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

// Mengekspor route mata kuliah
export default subjectRoutes
