// Mengimpor Hono untuk membuat route backend
import { Hono } from 'hono'

// Mengimpor fungsi untuk menggabungkan kondisi dan membandingkan data
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk membaca cookie
import { getCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from '../db'

// Mengimpor tabel sesi, jadwal belajar, dan jadwal mata kuliah
import { sessions, studySchedules, courseSchedules } from '../db/schema'

// Membuat route jadwal belajar
const scheduleRoutes = new Hono<{ Bindings: Env }>()

// Menampilkan semua jadwal belajar milik pengguna
scheduleRoutes.get('/api/schedules', async (c) => {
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

  // Mengambil jadwal belajar milik pengguna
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

  // Mengambil data jadwal dari frontend
  const body = await c.req.json<{
    courseScheduleId?: string | null
    title: string
    studyDate: string
    startTime: string
    endTime: string
    description?: string | null
  }>()

  // Memeriksa data wajib
  if (!body.title?.trim() || !body.studyDate || !body.startTime || !body.endTime) {
    return c.json({ pesan: 'Judul, tanggal, dan waktu jadwal wajib diisi.' }, 400)
  }

  // Memastikan waktu selesai setelah waktu mulai
  if (body.endTime <= body.startTime) {
    return c.json({ pesan: 'Waktu selesai harus setelah waktu mulai.' }, 400)
  }

  // Memastikan jadwal mata kuliah milik pengguna
  if (body.courseScheduleId) {
    const [courseSchedule] = await db
      .select()
      .from(courseSchedules)
      .where(
        and(
          eq(courseSchedules.id, body.courseScheduleId),
          eq(courseSchedules.userId, session.userId),
        ),
      )
      .limit(1)

    if (!courseSchedule) {
      return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
    }
  }

  // Menyimpan jadwal belajar baru
  const id = crypto.randomUUID()

  await db.insert(studySchedules).values({
    id,
    userId: session.userId,
    courseScheduleId: body.courseScheduleId || null,
    title: body.title.trim(),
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

  // Mengambil data perubahan jadwal dari frontend
  const body = await c.req.json<{
    courseScheduleId?: string | null
    title: string
    studyDate: string
    startTime: string
    endTime: string
    description?: string | null
    status?: string
  }>()

  // Memeriksa data wajib
  if (!body.title?.trim() || !body.studyDate || !body.startTime || !body.endTime) {
    return c.json({ pesan: 'Judul, tanggal, dan waktu jadwal wajib diisi.' }, 400)
  }

  // Memeriksa waktu jadwal
  if (body.endTime <= body.startTime) {
    return c.json({ pesan: 'Waktu selesai harus setelah waktu mulai.' }, 400)
  }

  // Memastikan status jadwal valid
  if (body.status && !['pending', 'in_progress', 'completed'].includes(body.status)) {
    return c.json({ pesan: 'Status jadwal tidak valid.' }, 400)
  }

  // Memastikan jadwal mata kuliah milik pengguna
  if (body.courseScheduleId) {
    const [courseSchedule] = await db
      .select()
      .from(courseSchedules)
      .where(
        and(
          eq(courseSchedules.id, body.courseScheduleId),
          eq(courseSchedules.userId, session.userId),
        ),
      )
      .limit(1)

    if (!courseSchedule) {
      return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
    }
  }

  // Memastikan jadwal belajar milik pengguna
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

  // Memperbarui data jadwal belajar
  await db
    .update(studySchedules)
    .set({
      courseScheduleId: body.courseScheduleId || null,
      title: body.title.trim(),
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

  // Memastikan jadwal belajar milik pengguna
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

  // Menghapus jadwal belajar
  await db.delete(studySchedules).where(eq(studySchedules.id, id))

  return c.json({ pesan: 'Jadwal belajar berhasil dihapus.' })
})

// Mengekspor route jadwal belajar
export default scheduleRoutes
