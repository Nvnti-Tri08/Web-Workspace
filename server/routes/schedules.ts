// Mengimpor Hono untuk membuat route backend
import { Hono } from 'hono'

// Mengimpor fungsi untuk menggabungkan kondisi dan membandingkan data
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk membaca cookie
import { getCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from '../db'

// Mengimpor tabel sesi, jadwal belajar, dan mata kuliah
import { sessions, studySchedules, subjects } from '../db/schema'

// Membuat route jadwal belajar
const scheduleRoutes = new Hono<{ Bindings: Env }>()

// Menampilkan semua jadwal belajar milik pengguna
scheduleRoutes.get('/api/schedules', async (c) => {
  // Mengambil ID sesi dari cookie
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa sesi pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Sesi tidak valid atau sudah berakhir.' }, 401)
  }

  // Mengambil jadwal milik pengguna yang sedang login
  const schedules = await db
    .select()
    .from(studySchedules)
    .where(eq(studySchedules.userId, session.userId))

  return c.json({ jadwal: schedules })
})

// Menambahkan jadwal belajar baru
scheduleRoutes.post('/api/schedules', async (c) => {
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa sesi pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Sesi tidak valid atau sudah berakhir.' }, 401)
  }

  // Mengambil data jadwal dari request
  const body = await c.req.json<{
    subjectId?: string | null
    title: string
    studyDate: string
    startTime: string
    endTime: string
    description?: string | null
  }>()

  // Memeriksa data wajib
  if (!body.title || !body.studyDate || !body.startTime || !body.endTime) {
    return c.json({ pesan: 'Judul, tanggal, dan waktu jadwal wajib diisi.' }, 400)
  }

  // Memastikan waktu selesai lebih besar dari waktu mulai
  if (body.endTime <= body.startTime) {
    return c.json({ pesan: 'Waktu selesai harus setelah waktu mulai.' }, 400)
  }

  // Memastikan mata kuliah yang dipilih milik pengguna
  if (body.subjectId) {
    const [subject] = await db
      .select()
      .from(subjects)
      .where(
        and(
          eq(subjects.id, body.subjectId),
          eq(subjects.userId, session.userId),
        ),
      )
      .limit(1)

    if (!subject) {
      return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
    }
  }

  // Menyimpan jadwal baru ke database
  const id = crypto.randomUUID()

  await db.insert(studySchedules).values({
    id,
    userId: session.userId,
    subjectId: body.subjectId || null,
    title: body.title,
    studyDate: body.studyDate,
    startTime: body.startTime,
    endTime: body.endTime,
    description: body.description || null,
  })

  return c.json({ pesan: 'Jadwal belajar berhasil ditambahkan.', id }, 201)
})

// Mengedit jadwal belajar
scheduleRoutes.put('/api/schedules/:id', async (c) => {
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa sesi pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Sesi tidak valid atau sudah berakhir.' }, 401)
  }

  const id = c.req.param('id')

  // Mengambil data jadwal yang akan diubah
  const body = await c.req.json<{
    subjectId?: string | null
    title: string
    studyDate: string
    startTime: string
    endTime: string
    description?: string | null
    status?: string
  }>()

  if (!body.title || !body.studyDate || !body.startTime || !body.endTime) {
    return c.json({ pesan: 'Judul, tanggal, dan waktu jadwal wajib diisi.' }, 400)
  }

  if (body.endTime <= body.startTime) {
    return c.json({ pesan: 'Waktu selesai harus setelah waktu mulai.' }, 400)
  }

  // Memastikan mata kuliah yang dipilih milik pengguna
  if (body.subjectId) {
    const [subject] = await db
      .select()
      .from(subjects)
      .where(
        and(
          eq(subjects.id, body.subjectId),
          eq(subjects.userId, session.userId),
        ),
      )
      .limit(1)

    if (!subject) {
      return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
    }
  }

  // Memastikan jadwal milik pengguna yang sedang login
  const [existingSchedule] = await db
    .select()
    .from(studySchedules)
    .where(
      and(
        eq(studySchedules.id, id),
        eq(studySchedules.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingSchedule) {
    return c.json({ pesan: 'Jadwal tidak ditemukan.' }, 404)
  }

  // Memperbarui data jadwal
  await db
    .update(studySchedules)
    .set({
      subjectId: body.subjectId || null,
      title: body.title,
      studyDate: body.studyDate,
      startTime: body.startTime,
      endTime: body.endTime,
      description: body.description || null,
      status: body.status || existingSchedule.status,
    })
    .where(eq(studySchedules.id, id))

  return c.json({ pesan: 'Jadwal belajar berhasil diperbarui.' })
})

// Menghapus jadwal belajar
scheduleRoutes.delete('/api/schedules/:id', async (c) => {
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa sesi pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Sesi tidak valid atau sudah berakhir.' }, 401)
  }

  const id = c.req.param('id')

  // Memastikan jadwal milik pengguna yang sedang login
  const [existingSchedule] = await db
    .select()
    .from(studySchedules)
    .where(
      and(
        eq(studySchedules.id, id),
        eq(studySchedules.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingSchedule) {
    return c.json({ pesan: 'Jadwal tidak ditemukan.' }, 404)
  }

  // Menghapus jadwal dari database
  await db.delete(studySchedules).where(eq(studySchedules.id, id))

  return c.json({ pesan: 'Jadwal belajar berhasil dihapus.' })
})

// Menjadikan route jadwal sebagai export
export default scheduleRoutes
