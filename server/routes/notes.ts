import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { getCookie } from 'hono/cookie'
import { createDb } from '../db'
import { sessions, subjects, notes, notePhotos } from '../db/schema'

// Mengatur tipe binding Cloudflare
type Env = {
  Bindings: {
    DB: D1Database
    BUCKET: R2Bucket
  }
}

const noteRoutes = new Hono<Env>()

// Mengambil ID pengguna dari session login
async function getUserId(c: any): Promise<string | null> {
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return null
  }

  const db = createDb(c.env.DB)

  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session) {
    return null
  }

  return session.userId
}

// Mengambil catatan yang dimiliki pengguna
async function getOwnedNote(
  db: ReturnType<typeof createDb>,
  noteId: string,
  userId: string,
) {
  const [note] = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.id, noteId),
        eq(notes.userId, userId),
      ),
    )
    .limit(1)

  return note
}

// Mengambil catatan berdasarkan mata kuliah
noteRoutes.get('/api/subjects/:subjectId/notes', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const subjectId = c.req.param('subjectId')
  const db = createDb(c.env.DB)

  // Memastikan mata kuliah milik pengguna
  const [subject] = await db
    .select()
    .from(subjects)
    .where(
      and(
        eq(subjects.id, subjectId),
        eq(subjects.userId, userId),
      ),
    )
    .limit(1)

  if (!subject) {
    return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
  }

  // Mengambil catatan milik mata kuliah tersebut
  const subjectNotes = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.subjectId, subjectId),
        eq(notes.userId, userId),
      ),
    )

  return c.json({ notes: subjectNotes })
})

// Menyimpan catatan baru untuk mata kuliah
noteRoutes.post('/api/subjects/:subjectId/notes', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const subjectId = c.req.param('subjectId')
  const body = await c.req.json<{
    title: string
    content: string
  }>()

  if (!body.title?.trim() || !body.content?.trim()) {
    return c.json(
      { pesan: 'Judul dan isi catatan harus diisi.' },
      400,
    )
  }

  const db = createDb(c.env.DB)

  // Memastikan mata kuliah dimiliki pengguna
  const [subject] = await db
    .select()
    .from(subjects)
    .where(
      and(
        eq(subjects.id, subjectId),
        eq(subjects.userId, userId),
      ),
    )
    .limit(1)

  if (!subject) {
    return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
  }

  const noteId = crypto.randomUUID()

  // Menyimpan catatan ke database
  await db.insert(notes).values({
    id: noteId,
    userId,
    subjectId,
    title: body.title.trim(),
    content: body.content.trim(),
  })

  return c.json(
    {
      pesan: 'Catatan berhasil disimpan.',
      note: {
        id: noteId,
        userId,
        subjectId,
        title: body.title.trim(),
        content: body.content.trim(),
      },
    },
    201,
  )
})

// Mengambil seluruh catatan pengguna
noteRoutes.get('/api/notes', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  const userNotes = await db
    .select()
    .from(notes)
    .where(eq(notes.userId, userId))

  return c.json({ notes: userNotes })
})

// Mengubah catatan
noteRoutes.put('/api/notes/:noteId', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const noteId = c.req.param('noteId')
  const body = await c.req.json<{
    title: string
    content: string
  }>()

  if (!body.title?.trim() || !body.content?.trim()) {
    return c.json(
      { pesan: 'Judul dan isi catatan harus diisi.' },
      400,
    )
  }

  const db = createDb(c.env.DB)
  const note = await getOwnedNote(db, noteId, userId)

  if (!note) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Memperbarui isi catatan
  await db
    .update(notes)
    .set({
      title: body.title.trim(),
      content: body.content.trim(),
    })
    .where(eq(notes.id, noteId))

  return c.json({ pesan: 'Catatan berhasil diperbarui.' })
})

// Menghapus catatan
noteRoutes.delete('/api/notes/:noteId', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const noteId = c.req.param('noteId')
  const db = createDb(c.env.DB)
  const note = await getOwnedNote(db, noteId, userId)

  if (!note) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Menghapus file foto dari R2 sebelum menghapus catatan
  const photos = await db
    .select()
    .from(notePhotos)
    .where(eq(notePhotos.noteId, noteId))

  for (const photo of photos) {
    await c.env.BUCKET.delete(photo.imageKey)
  }

  // Menghapus catatan dari database
  await db.delete(notes).where(eq(notes.id, noteId))

  return c.json({ pesan: 'Catatan berhasil dihapus.' })
})

// Mengunggah foto dokumentasi catatan
noteRoutes.post('/api/notes/:noteId/photos', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const noteId = c.req.param('noteId')
  const db = createDb(c.env.DB)
  const note = await getOwnedNote(db, noteId, userId)

  if (!note) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  const formData = await c.req.formData()
  const file = formData.get('photo')

  if (!(file instanceof File)) {
    return c.json({ pesan: 'Pilih foto terlebih dahulu.' }, 400)
  }

  // Memeriksa format foto
  const extensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }

  if (!extensions[file.type]) {
    return c.json(
      { pesan: 'Format foto harus JPG, PNG, atau WEBP.' },
      400,
    )
  }

  // Memeriksa ukuran foto maksimal 5 MB
  if (file.size > 5 * 1024 * 1024) {
    return c.json({ pesan: 'Ukuran foto maksimal 5 MB.' }, 400)
  }

  // Menentukan lokasi penyimpanan foto di R2
  const imageKey =
    `${userId}/${noteId}/${crypto.randomUUID()}.${extensions[file.type]}`

  // Mengunggah foto ke R2
  await c.env.BUCKET.put(imageKey, await file.arrayBuffer(), {
    httpMetadata: {
      contentType: file.type,
    },
  })

  const photoId = crypto.randomUUID()

  try {
    // Menyimpan informasi foto ke database
    await db.insert(notePhotos).values({
      id: photoId,
      noteId,
      imageKey,
    })
  } catch (error) {
    // Menghapus file R2 jika penyimpanan database gagal
    await c.env.BUCKET.delete(imageKey)
    throw error
  }

  return c.json(
    { pesan: 'Foto berhasil diunggah.' },
    201,
  )
})

// Mengambil daftar foto dokumentasi catatan
noteRoutes.get('/api/notes/:noteId/photos', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const noteId = c.req.param('noteId')
  const db = createDb(c.env.DB)
  const note = await getOwnedNote(db, noteId, userId)

  if (!note) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  const photos = await db
    .select({
      id: notePhotos.id,
      createdAt: notePhotos.createdAt,
    })
    .from(notePhotos)
    .where(eq(notePhotos.noteId, noteId))

  // Menyiapkan URL untuk menampilkan foto
  const result = photos.map((photo) => ({
    id: photo.id,
    createdAt: photo.createdAt,
    url: `/api/notes/${noteId}/photos/${photo.id}`,
  }))

  return c.json({ photos: result })
})

// Menampilkan satu foto dokumentasi
noteRoutes.get('/api/notes/:noteId/photos/:photoId', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const noteId = c.req.param('noteId')
  const photoId = c.req.param('photoId')
  const db = createDb(c.env.DB)

  const note = await getOwnedNote(db, noteId, userId)

  if (!note) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Mencari informasi foto
  const [photo] = await db
    .select()
    .from(notePhotos)
    .where(
      and(
        eq(notePhotos.id, photoId),
        eq(notePhotos.noteId, noteId),
      ),
    )
    .limit(1)

  if (!photo) {
    return c.json({ pesan: 'Foto tidak ditemukan.' }, 404)
  }

  // Mengambil foto dari R2
  const object = await c.env.BUCKET.get(photo.imageKey)

  if (!object) {
    return c.json({ pesan: 'File foto tidak ditemukan.' }, 404)
  }

  return new Response(object.body, {
    headers: {
      'Content-Type':
        object.httpMetadata?.contentType || 'application/octet-stream',
      'Cache-Control': 'private, max-age=3600',
    },
  })
})

// Menghapus foto dokumentasi
noteRoutes.delete('/api/notes/:noteId/photos/:photoId', async (c) => {
  const userId = await getUserId(c)

  if (!userId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const noteId = c.req.param('noteId')
  const photoId = c.req.param('photoId')
  const db = createDb(c.env.DB)

  const note = await getOwnedNote(db, noteId, userId)

  if (!note) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Mencari foto yang akan dihapus
  const [photo] = await db
    .select()
    .from(notePhotos)
    .where(
      and(
        eq(notePhotos.id, photoId),
        eq(notePhotos.noteId, noteId),
      ),
    )
    .limit(1)

  if (!photo) {
    return c.json({ pesan: 'Foto tidak ditemukan.' }, 404)
  }

  // Menghapus foto dari R2
  await c.env.BUCKET.delete(photo.imageKey)

  // Menghapus informasi foto dari database
  await db
    .delete(notePhotos)
    .where(eq(notePhotos.id, photoId))

  return c.json({ pesan: 'Foto berhasil dihapus.' })
})

export default noteRoutes
