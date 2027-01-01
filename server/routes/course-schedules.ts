// Mengimpor Hono untuk membuat route backend
import { Hono } from 'hono'

// Mengimpor fungsi untuk membandingkan data
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk membaca cookie
import { getCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from '../db'

// Mengimpor tabel sesi dan jadwal kuliah
import { sessions, courseSchedules } from '../db/schema'

// Membuat route jadwal kuliah
const courseScheduleRoutes = new Hono<{ Bindings: Env }>()

// Menampilkan semua jadwal kuliah milik pengguna
courseScheduleRoutes.get('/api/course-schedules', async (c) => {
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

  // Mengambil jadwal kuliah milik pengguna
  const schedules = await db
    .select()
    .from(courseSchedules)
    .where(eq(courseSchedules.userId, session.userId))

  return c.json({ jadwal: schedules })
})

// Menambahkan jadwal kuliah baru
courseScheduleRoutes.post('/api/course-schedules', async (c) => {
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
    name: string
    dayOfWeek: string
    startTime: string
    endTime: string
    room?: string | null
    lecturer?: string | null
  }>()

  // Memeriksa data wajib
  if (
    !body.name?.trim() ||
    !body.dayOfWeek ||
    !body.startTime ||
    !body.endTime
  ) {
    return c.json({ pesan: 'Nama mata kuliah, hari, dan waktu wajib diisi.' }, 400)
  }

  // Memastikan waktu selesai setelah waktu mulai
  if (body.endTime <= body.startTime) {
    return c.json({ pesan: 'Waktu selesai harus setelah waktu mulai.' }, 400)
  }

  // Menyimpan jadwal kuliah baru
  const id = crypto.randomUUID()

  await db.insert(courseSchedules).values({
    id,
    userId: session.userId,
    name: body.name.trim(),
    dayOfWeek: body.dayOfWeek,
    startTime: body.startTime,
    endTime: body.endTime,
    room: body.room?.trim() || null,
    lecturer: body.lecturer?.trim() || null,
  })

  return c.json({ pesan: 'Jadwal kuliah berhasil ditambahkan.', id }, 201)
})

// Mengedit jadwal kuliah
courseScheduleRoutes.put('/api/course-schedules/:id', async (c) => {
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

  // Mengambil data perubahan jadwal
  const body = await c.req.json<{
    name: string
    dayOfWeek: string
    startTime: string
    endTime: string
    room?: string | null
    lecturer?: string | null
  }>()

  // Memeriksa data wajib
  if (
    !body.name?.trim() ||
    !body.dayOfWeek ||
    !body.startTime ||
    !body.endTime
  ) {
    return c.json({ pesan: 'Nama mata kuliah, hari, dan waktu wajib diisi.' }, 400)
  }

  // Memastikan waktu selesai setelah waktu mulai
  if (body.endTime <= body.startTime) {
    return c.json({ pesan: 'Waktu selesai harus setelah waktu mulai.' }, 400)
  }

  // Memastikan jadwal milik pengguna
  const [existingSchedule] = await db
    .select()
    .from(courseSchedules)
    .where(
      and(
        eq(courseSchedules.id, id),
        eq(courseSchedules.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingSchedule) {
    return c.json({ pesan: 'Jadwal kuliah tidak ditemukan.' }, 404)
  }

  // Memperbarui jadwal kuliah
  await db
    .update(courseSchedules)
    .set({
      name: body.name.trim(),
      dayOfWeek: body.dayOfWeek,
      startTime: body.startTime,
      endTime: body.endTime,
      room: body.room?.trim() || null,
      lecturer: body.lecturer?.trim() || null,
    })
    .where(eq(courseSchedules.id, id))

  return c.json({ pesan: 'Jadwal kuliah berhasil diperbarui.' })
})

// Menghapus jadwal kuliah
courseScheduleRoutes.delete('/api/course-schedules/:id', async (c) => {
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

  // Memastikan jadwal milik pengguna
  const [existingSchedule] = await db
    .select()
    .from(courseSchedules)
    .where(
      and(
        eq(courseSchedules.id, id),
        eq(courseSchedules.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingSchedule) {
    return c.json({ pesan: 'Jadwal kuliah tidak ditemukan.' }, 404)
  }

  // Menghapus jadwal kuliah
  await db.delete(courseSchedules).where(eq(courseSchedules.id, id))

  return c.json({ pesan: 'Jadwal kuliah berhasil dihapus.' })
})

// Mengekspor route jadwal kuliah
export default courseScheduleRoutes
