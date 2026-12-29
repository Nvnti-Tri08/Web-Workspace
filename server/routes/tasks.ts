// Mengimpor Hono untuk membuat route backend
import { Hono } from 'hono'

// Mengimpor fungsi untuk membandingkan dan menggabungkan kondisi
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk membaca cookie
import { getCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from '../db'

// Mengimpor tabel sesi, tugas, dan mata kuliah
import { sessions, tasks, subjects } from '../db/schema'

// Membuat route tugas
const taskRoutes = new Hono<{ Bindings: Env }>()

// Menampilkan semua tugas milik pengguna
taskRoutes.get('/api/tasks', async (c) => {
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

  // Mengambil tugas milik pengguna yang sedang login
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

  // Mengambil data tugas dari request
  const body = await c.req.json<{
    subjectId?: string | null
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

  // Memeriksa pilihan prioritas
  const priority = body.priority || 'medium'

  if (!['low', 'medium', 'high'].includes(priority)) {
    return c.json({ pesan: 'Prioritas tugas tidak valid.' }, 400)
  }

  // Memeriksa pilihan status
  const status = body.status || 'pending'

  if (!['pending', 'in_progress', 'completed'].includes(status)) {
    return c.json({ pesan: 'Status tugas tidak valid.' }, 400)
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

  // Menyimpan tugas baru ke database
  const id = crypto.randomUUID()

  await db.insert(tasks).values({
    id,
    userId: session.userId,
    subjectId: body.subjectId || null,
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

  // Mengambil data tugas yang akan diubah
  const body = await c.req.json<{
    subjectId?: string | null
    title: string
    description?: string | null
    deadline?: number | null
    priority?: string
    status?: string
  }>()

  if (!body.title?.trim()) {
    return c.json({ pesan: 'Judul tugas wajib diisi.' }, 400)
  }

  const priority = body.priority || 'medium'
  const status = body.status || 'pending'

  if (!['low', 'medium', 'high'].includes(priority)) {
    return c.json({ pesan: 'Prioritas tugas tidak valid.' }, 400)
  }

  if (!['pending', 'in_progress', 'completed'].includes(status)) {
    return c.json({ pesan: 'Status tugas tidak valid.' }, 400)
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

  // Memastikan tugas milik pengguna yang sedang login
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
      subjectId: body.subjectId || null,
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

  // Memastikan tugas milik pengguna yang sedang login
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

  // Menghapus tugas dari database
  await db.delete(tasks).where(eq(tasks.id, id))

  return c.json({ pesan: 'Tugas berhasil dihapus.' })
})

// Menjadikan route tugas sebagai export
export default taskRoutes
