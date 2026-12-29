// Mengimpor Hono untuk membuat route API
import { Hono } from 'hono'

// Mengimpor fungsi untuk kondisi database
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk membaca cookie
import { getCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from '../db'

// Mengimpor tabel yang digunakan untuk catatan dan foto
import { sessions, subjects, notes, notePhotos } from '../db/schema'

// Membuat route khusus catatan dan foto
const noteRoutes = new Hono<{ Bindings: Env }>()

// Mengambil daftar catatan berdasarkan mata kuliah
noteRoutes.get('/api/subjects/:id/notes', async (c) => {
  // Mengambil cookie sesi pengguna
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
    return c.json({ pesan: 'Sesi tidak valid.' }, 401)
  }

  // Memeriksa kepemilikan mata kuliah
  const [subject] = await db
    .select()
    .from(subjects)
    .where(
      and(
        eq(subjects.id, c.req.param('id')),
        eq(subjects.userId, session.userId),
      ),
    )
    .limit(1)

  if (!subject) {
    return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
  }

  // Mengambil catatan milik mata kuliah
  const subjectNotes = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.subjectId, subject.id),
        eq(notes.userId, session.userId),
      ),
    )

  return c.json({ notes: subjectNotes })
})

// Menambahkan catatan baru pada mata kuliah
noteRoutes.post('/api/subjects/:id/notes', async (c) => {
  // Mengambil cookie sesi pengguna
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
    return c.json({ pesan: 'Sesi tidak valid.' }, 401)
  }

  // Memeriksa kepemilikan mata kuliah
  const [subject] = await db
    .select()
    .from(subjects)
    .where(
      and(
        eq(subjects.id, c.req.param('id')),
        eq(subjects.userId, session.userId),
      ),
    )
    .limit(1)

  if (!subject) {
    return c.json({ pesan: 'Mata kuliah tidak ditemukan.' }, 404)
  }

  // Mengambil judul dan isi catatan dari permintaan
  const body = await c.req.json<{
    title: string
    content: string
  }>()

  // Memeriksa kelengkapan catatan
  if (!body.title?.trim() || !body.content?.trim()) {
    return c.json({ pesan: 'Judul dan isi catatan wajib diisi.' }, 400)
  }

  // Menyimpan catatan ke database
  const [newNote] = await db
    .insert(notes)
    .values({
      id: crypto.randomUUID(),
      userId: session.userId,
      subjectId: subject.id,
      title: body.title.trim(),
      content: body.content.trim(),
    })
    .returning()

  return c.json(
    { pesan: 'Catatan berhasil ditambahkan.', note: newNote },
    201,
  )
})

// Mengedit catatan berdasarkan ID
noteRoutes.put('/api/notes/:noteId', async (c) => {
  // Mengambil ID session dari cookie
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa session pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil ID catatan dari URL
  const noteId = c.req.param('noteId')

  // Mengambil perubahan judul dan isi catatan
  const body = await c.req.json<{
    title: string
    content: string
  }>()

  const title = body.title?.trim()
  const content = body.content?.trim()

  if (!title || !content) {
    return c.json({ pesan: 'Judul dan isi catatan wajib diisi.' }, 400)
  }

  // Memeriksa kepemilikan catatan
  const [existingNote] = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.id, noteId),
        eq(notes.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingNote) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Memperbarui catatan
  await db
    .update(notes)
    .set({ title, content })
    .where(eq(notes.id, noteId))

  return c.json({ pesan: 'Catatan berhasil diperbarui.' })
})

// Menghapus catatan berdasarkan ID
noteRoutes.delete('/api/notes/:noteId', async (c) => {
  // Mengambil ID session dari cookie
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa session pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil ID catatan dari URL
  const noteId = c.req.param('noteId')

  // Memeriksa kepemilikan catatan
  const [existingNote] = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.id, noteId),
        eq(notes.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingNote) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Menghapus catatan dari database
  await db
    .delete(notes)
    .where(eq(notes.id, noteId))

  return c.json({ pesan: 'Catatan berhasil dihapus.' })
})

// Mengunggah foto dokumentasi ke R2
noteRoutes.post('/api/notes/:noteId/photos', async (c) => {
  // Mengambil ID session dari cookie
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa session pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil ID catatan dari URL
  const noteId = c.req.param('noteId')

  // Memeriksa kepemilikan catatan
  const [existingNote] = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.id, noteId),
        eq(notes.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingNote) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Mengambil foto dari form
  const formData = await c.req.formData()
  const file = formData.get('photo')

  // Memeriksa apakah file berupa foto
  if (!(file instanceof File)) {
    return c.json({ pesan: 'Foto harus dipilih.' }, 400)
  }

  // Menentukan format foto yang diperbolehkan
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ]

  if (!allowedTypes.includes(file.type)) {
    return c.json({ pesan: 'Format foto tidak didukung.' }, 400)
  }

  // Membatasi ukuran foto maksimal 5 MB
  if (file.size === 0 || file.size > 5 * 1024 * 1024) {
    return c.json({ pesan: 'Ukuran foto maksimal 5 MB.' }, 400)
  }

  // Menentukan ekstensi foto
  const extensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }

  // Membuat nama file unik untuk R2
  const imageKey = `${session.userId}/${noteId}/${crypto.randomUUID()}.${extensions[file.type]}`

  // Mengambil isi file foto
  const imageData = await file.arrayBuffer()

  // Menyimpan foto ke R2
  await c.env.BUCKET.put(imageKey, imageData, {
    httpMetadata: {
      contentType: file.type,
    },
  })

  try {
    // Menyimpan informasi foto ke database
    const [newPhoto] = await db
      .insert(notePhotos)
      .values({
        id: crypto.randomUUID(),
        noteId,
        imageKey,
      })
      .returning()

    return c.json({
      pesan: 'Foto berhasil diunggah.',
      photo: newPhoto,
    }, 201)
  } catch (error) {
    // Menghapus foto dari R2 jika penyimpanan database gagal
    await c.env.BUCKET.delete(imageKey)
    throw error
  }
})

// Mengambil daftar foto dokumentasi dari sebuah catatan
noteRoutes.get('/api/notes/:noteId/photos', async (c) => {
  // Mengambil ID session dari cookie
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa session pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil ID catatan dari URL
  const noteId = c.req.param('noteId')

  // Memastikan catatan dimiliki pengguna yang sedang login
  const [existingNote] = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.id, noteId),
        eq(notes.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingNote) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Mengambil daftar foto dari database
  const photos = await db
    .select({
      id: notePhotos.id,
      createdAt: notePhotos.createdAt,
    })
    .from(notePhotos)
    .where(eq(notePhotos.noteId, noteId))

  // Mengirim daftar foto ke frontend
  return c.json({
    pesan: 'Daftar foto berhasil diambil.',
    photos: photos.map((photo) => ({
      ...photo,
      url: `/api/notes/${noteId}/photos/${photo.id}`,
    })),
  })
})

// Menampilkan foto dokumentasi dari R2
noteRoutes.get('/api/notes/:noteId/photos/:photoId', async (c) => {
  // Mengambil ID session dari cookie
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa session pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil ID catatan dan foto dari URL
  const noteId = c.req.param('noteId')
  const photoId = c.req.param('photoId')

  // Memastikan catatan dimiliki pengguna yang sedang login
  const [existingNote] = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.id, noteId),
        eq(notes.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingNote) {
    return c.json({ pesan: 'Catatan tidak ditemukan.' }, 404)
  }

  // Mencari foto berdasarkan ID dan catatan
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

  // Mengambil file gambar dari R2
  const image = await c.env.BUCKET.get(photo.imageKey)

  if (!image) {
    return c.json({ pesan: 'File gambar tidak ditemukan.' }, 404)
  }

  // Mengirim gambar ke browser
  return new Response(image.body, {
    headers: {
      'Content-Type': image.httpMetadata?.contentType || 'application/octet-stream',
      'Cache-Control': 'private, no-store',
    },
  })
})

// Menghapus foto dokumentasi dari R2
noteRoutes.delete('/api/notes/:noteId/photos/:photoId', async (c) => {
  // Mengambil ID session dari cookie
  const sessionId = getCookie(c, 'study-planner-session')

  if (!sessionId) {
    return c.json({ pesan: 'Silakan login terlebih dahulu.' }, 401)
  }

  const db = createDb(c.env.DB)

  // Memeriksa session pengguna
  const [session] = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  if (!session || session.expiresAt <= Math.floor(Date.now() / 1000)) {
    return c.json({ pesan: 'Session tidak valid.' }, 401)
  }

  // Mengambil ID catatan dan foto dari URL
  const noteId = c.req.param('noteId')
  const photoId = c.req.param('photoId')

  // Memastikan catatan dimiliki pengguna yang sedang login
  const [existingNote] = await db
    .select()
    .from(notes)
    .where(
      and(
        eq(notes.id, noteId),
        eq(notes.userId, session.userId),
      ),
    )
    .limit(1)

  if (!existingNote) {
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

  // Menghapus file foto dari R2
  await c.env.BUCKET.delete(photo.imageKey)

  // Menghapus informasi foto dari database
  await db
    .delete(notePhotos)
    .where(eq(notePhotos.id, photoId))

  return c.json({
    pesan: 'Foto berhasil dihapus.',
  })
})

// Mengekspor route catatan dan foto
export default noteRoutes
