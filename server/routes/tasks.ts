// Mengimpor Hono untuk membuat route backend
import { Hono } from 'hono'

// Mengimpor fungsi untuk menggabungkan kondisi dan membandingkan data
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk membaca cookie
import { getCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from '../db'

// Mengimpor tabel sesi, tugas, dan jadwal mata kuliah
import { sessions, tasks, courseSchedules } from '../db/schema'

// Membuat route tugas
const taskRoutes = new Hono<{ Bindings: Env }>()

// Menampilkan semua tugas milik pengguna
taskRoutes.get('/api/tasks', async (c) => {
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

  // Mengambil tugas milik pengguna
  const userTasks = await db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, session.userId))

  return c.json({ tugas: userTasks })
})

// Menambahkan tugas baru
taskRoutes.post('/api/tasks', async (c) => {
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

  // Mengambil data tugas dari frontend
  const body = await c.req.json<{
    courseScheduleId?: string | null
    title: string
    description?: string | null
    deadline?: number | null
    priority?: string
    status?: string
  }>()

  // Memeriksa judul tugas
  if (!body.title?.trim()) {
    return c.json({ pesan: 'Judul tugas wajib diisi.' }, 400)
  }

  // Memeriksa prioritas tugas
  const priority = body.priority || 'medium'

  if (!['low', 'medium', 'high'].includes(priority)) {
    return c.json({ pesan: 'Prioritas tugas tidak valid.' }, 400)
  }

  // Memeriksa status tugas
  const status = body.status || 'pending'

  if (!['pending', 'in_progress', 'completed'].includes(status)) {
    return c.json({ pesan: 'Status tugas tidak valid.' }, 400)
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

  // Menyimpan tugas baru
  const id = crypto.randomUUID()

  await db.insert(tasks).values({
    id,
    userId: session.userId,
    courseScheduleId: body.courseScheduleId || null,
    title: body.title.trim(),
    description: body.description || null,
    deadline: body.deadline ?? null,
    priority,
    status,
  })

  return c.json({ pesan: 'Tugas berhasil ditambahkan.', id }, 201)
})

// Mengedit tugas
taskRoutes.put('/api/tasks/:id', async (c) => {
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

  // Mengambil data tugas dari frontend
  const body = await c.req.json<{
    courseScheduleId?: string | null
    title: string
    description?: string | null
    deadline?: number | null
    priority?: string
    status?: string
  }>()

  // Memeriksa judul tugas
  if (!body.title?.trim()) {
    return c.json({ pesan: 'Judul tugas wajib diisi.' }, 400)
  }

  // Memeriksa prioritas dan status
  const priority = body.priority || 'medium'
  const status = body.status || 'pending'

  if (!['low', 'medium', 'high'].includes(priority)) {
    return c.json({ pesan: 'Prioritas tugas tidak valid.' }, 400)
  }

  if (!['pending', 'in_progress', 'completed'].includes(status)) {
    return c.json({ pesan: 'Status tugas tidak valid.' }, 400)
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

  // Memastikan tugas milik pengguna
  const [existingTask] = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.id, id),
        eq(tasks.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingTask) {
    return c.json({ pesan: 'Tugas tidak ditemukan.' }, 404)
  }

  // Memperbarui data tugas
  await db
    .update(tasks)
    .set({
      courseScheduleId: body.courseScheduleId || null,
      title: body.title.trim(),
      description: body.description || null,
      deadline: body.deadline ?? null,
      priority,
      status,
    })
    .where(eq(tasks.id, id))

  return c.json({ pesan: 'Tugas berhasil diperbarui.' })
})

// Menghapus tugas
taskRoutes.delete('/api/tasks/:id', async (c) => {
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

  // Memastikan tugas milik pengguna
  const [existingTask] = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.id, id),
        eq(tasks.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingTask) {
    return c.json({ pesan: 'Tugas tidak ditemukan.' }, 404)
  }

  // Menghapus tugas
  await db.delete(tasks).where(eq(tasks.id, id))

  return c.json({ pesan: 'Tugas berhasil dihapus.' })
})

// Mengekspor route tugas
export default taskRoutes
