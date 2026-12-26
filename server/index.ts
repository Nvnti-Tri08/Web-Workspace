// Mengimpor Hono untuk membuat aplikasi backend
import { Hono } from 'hono'

// Mengimpor fungsi untuk membandingkan dan menggabungkan kondisi
import { and, eq } from 'drizzle-orm'

// Mengimpor fungsi untuk mengelola cookie
import { getCookie, setCookie } from 'hono/cookie'

// Mengimpor koneksi database
import { createDb } from './db'

// Mengimpor tabel pengguna, sesi, mata kuliah, catatan, dan foto
import { users, sessions, subjects, notes, notePhotos } from './db/schema'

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


// Mengambil daftar catatan berdasarkan mata kuliah
app.get('/api/subjects/:id/notes', async (c) => {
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
app.post('/api/subjects/:id/notes', async (c) => {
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

  // Memeriksa apakah judul dan isi catatan sudah diisi
  if (!body.title?.trim() || !body.content?.trim()) {
    return c.json({ pesan: 'Judul dan isi catatan wajib diisi.' }, 400)
  }

  // Menyimpan catatan ke database
  const [newNote] = await db
    .insert(notes)
    .values({
      // Membuat ID unik untuk catatan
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
app.put('/api/notes/:noteId', async (c) => {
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

  // Memeriksa kelengkapan catatan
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
app.delete('/api/notes/:noteId', async (c) => {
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
app.post('/api/notes/:noteId/photos', async (c) => {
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
app.get('/api/notes/:noteId/photos', async (c) => {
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
app.get('/api/notes/:noteId/photos/:photoId', async (c) => {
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
app.delete('/api/notes/:noteId/photos/:photoId', async (c) => {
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

// Menjadikan aplikasi Hono sebagai backend Cloudflare Worker
export default app
