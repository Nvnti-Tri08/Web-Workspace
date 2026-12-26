<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

// Mengambil ID mata kuliah dari URL
const route = useRoute()
const subjectId = String(route.params.id)

// Menyimpan informasi mata kuliah
const subject = ref<{
  id: string
  name: string
  description: string | null
} | null>(null)

// Menyimpan data catatan
const notes = ref<{
  id: string
  title: string
  content: string
}[]>([])

// Menyimpan input catatan baru
const noteTitle = ref('')
const noteContent = ref('')

// Menyimpan daftar foto setiap catatan
const notePhotos = ref<Record<string, {
  id: string
  createdAt: number
  url: string
}[]>>({})

// Menyimpan file foto yang dipilih
const selectedPhotos = ref<Record<string, File | null>>({})

// Menyimpan status upload foto
const uploadingNoteId = ref<string | null>(null)

// Menyimpan pesan kesalahan foto
const photoError = ref('')

// Menyimpan URL foto yang sedang diperbesar
const previewPhoto = ref('')

// Membuka foto dalam tampilan besar
function openPhoto(url: string) {
  previewPhoto.value = url
}

// Menutup tampilan foto
function closePhoto() {
  previewPhoto.value = ''
}

// Menyimpan input catatan yang sedang diedit
const editingNoteId = ref<string | null>(null)
const editTitle = ref('')
const editContent = ref('')

// Menyimpan status dan pesan halaman
const isLoading = ref(false)
const isSaving = ref(false)
const isUpdating = ref(false)
const showNoteForm = ref(false)
const errorMessage = ref('')
const noteError = ref('')

// Mengambil detail mata kuliah dari backend
async function fetchSubject() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    // Mengambil daftar mata kuliah
    const response = await fetch('/api/subjects')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal mengambil data.')
    }

    // Mencari mata kuliah berdasarkan ID URL
    subject.value = result.subjects.find(
      (item: { id: string }) => item.id === subjectId,
    ) || null

    if (!subject.value) {
      errorMessage.value = 'Mata kuliah tidak ditemukan.'
      return
    }

    // Mengambil catatan setelah mata kuliah ditemukan
    await fetchNotes()
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  } finally {
    isLoading.value = false
  }
}

// Mengambil daftar catatan dari backend
async function fetchNotes() {
  const response = await fetch(`/api/subjects/${subjectId}/notes`)
  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.pesan || 'Gagal mengambil catatan.')
  }

  // Menyimpan daftar catatan
  notes.value = result.notes

  // Mengambil dokumentasi foto setiap catatan
  await fetchAllNotePhotos()
}

// Mengambil foto dari satu catatan
async function fetchNotePhotos(noteId: string) {
  const response = await fetch(`/api/notes/${noteId}/photos`)
  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.pesan || 'Gagal mengambil foto.')
  }

  // Menyimpan foto berdasarkan ID catatan
  notePhotos.value[noteId] = result.photos
}

// Mengambil foto dari seluruh catatan
async function fetchAllNotePhotos() {
  for (const note of notes.value) {
    await fetchNotePhotos(note.id)
  }
}

// Memilih file foto
function selectPhoto(noteId: string, event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0] || null

  photoError.value = ''

  if (!file) {
    selectedPhotos.value[noteId] = null
    return
  }

  // Memeriksa format foto
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

  if (!allowedTypes.includes(file.type)) {
    photoError.value = 'Format foto harus JPG, PNG, atau WEBP.'
    selectedPhotos.value[noteId] = null
    target.value = ''
    return
  }

  // Memeriksa ukuran foto maksimal 5 MB
  if (file.size > 5 * 1024 * 1024) {
    photoError.value = 'Ukuran foto maksimal 5 MB.'
    selectedPhotos.value[noteId] = null
    target.value = ''
    return
  }

  selectedPhotos.value[noteId] = file
}

// Mengunggah foto dokumentasi
async function uploadPhoto(noteId: string) {
  const file = selectedPhotos.value[noteId]

  if (!file) {
    photoError.value = 'Pilih foto terlebih dahulu.'
    return
  }

  uploadingNoteId.value = noteId
  photoError.value = ''

  try {
    // Menyiapkan file untuk dikirim ke backend
    const formData = new FormData()
    formData.append('photo', file)

    // Mengirim foto ke backend
    const response = await fetch(`/api/notes/${noteId}/photos`, {
      method: 'POST',
      body: formData,
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal mengunggah foto.')
    }

    // Mengosongkan pilihan file
    selectedPhotos.value[noteId] = null

    // Memperbarui daftar foto
    await fetchNotePhotos(noteId)

    // Mengosongkan input file
    const input = document.getElementById(
      `photo-${noteId}`,
    ) as HTMLInputElement | null

    if (input) {
      input.value = ''
    }
  } catch (error) {
    photoError.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  } finally {
    uploadingNoteId.value = null
  }
}

// Menghapus foto dokumentasi
async function deletePhoto(noteId: string, photoId: string) {
  // Meminta konfirmasi sebelum menghapus foto
  if (!window.confirm('Yakin ingin menghapus foto ini?')) {
    return
  }

  photoError.value = ''

  try {
    // Mengirim permintaan hapus ke backend
    const response = await fetch(
      `/api/notes/${noteId}/photos/${photoId}`,
      {
        method: 'DELETE',
      },
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menghapus foto.')
    }

    // Memperbarui daftar foto
    await fetchNotePhotos(noteId)
  } catch (error) {
    photoError.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  }
}

// Menampilkan form tambah catatan
function openNoteForm() {
  showNoteForm.value = true
  noteError.value = ''
}

// Menutup form tambah catatan
function closeNoteForm() {
  showNoteForm.value = false
  noteTitle.value = ''
  noteContent.value = ''
  noteError.value = ''
}

// Menyimpan catatan baru
async function saveNote() {
  if (!noteTitle.value.trim() || !noteContent.value.trim()) {
    noteError.value = 'Judul dan isi catatan harus diisi.'
    return
  }

  isSaving.value = true
  noteError.value = ''

  try {
    // Mengirim catatan baru ke backend
    const response = await fetch(`/api/subjects/${subjectId}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: noteTitle.value,
        content: noteContent.value,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menyimpan catatan.')
    }

    // Memperbarui daftar catatan
    await fetchNotes()

    closeNoteForm()
  } catch (error) {
    noteError.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  } finally {
    isSaving.value = false
  }
}

// Menampilkan form edit catatan
function openEditForm(note: { id: string; title: string; content: string }) {
  editingNoteId.value = note.id
  editTitle.value = note.title
  editContent.value = note.content
  noteError.value = ''
}

// Membatalkan proses edit catatan
function cancelEdit() {
  editingNoteId.value = null
  editTitle.value = ''
  editContent.value = ''
  noteError.value = ''
}

// Menyimpan perubahan catatan
async function updateNote(noteId: string) {
  if (!editTitle.value.trim() || !editContent.value.trim()) {
    noteError.value = 'Judul dan isi catatan harus diisi.'
    return
  }

  isUpdating.value = true
  noteError.value = ''

  try {
    // Mengirim perubahan catatan ke backend
    const response = await fetch(`/api/notes/${noteId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: editTitle.value,
        content: editContent.value,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal mengubah catatan.')
    }

    await fetchNotes()
    cancelEdit()
  } catch (error) {
    noteError.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  } finally {
    isUpdating.value = false
  }
}

// Menghapus catatan
async function deleteNote(noteId: string) {
  if (!window.confirm('Yakin ingin menghapus catatan ini?')) {
    return
  }

  noteError.value = ''

  try {
    // Mengirim permintaan hapus ke backend
    const response = await fetch(`/api/notes/${noteId}`, {
      method: 'DELETE',
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menghapus catatan.')
    }

    // Memperbarui daftar catatan
    await fetchNotes()

    // Menghapus data foto dari tampilan
    delete notePhotos.value[noteId]
    delete selectedPhotos.value[noteId]
  } catch (error) {
    noteError.value =
      error instanceof Error ? error.message : 'Terjadi kesalahan.'
  }
}

// Mengambil data ketika halaman dibuka
onMounted(() => {
  fetchSubject()
})
</script>

<template>
  <!-- Bagian utama halaman detail mata kuliah -->
  <section class="detail-page">
    <!-- Menampilkan status loading -->
    <p v-if="isLoading">Memuat detail mata kuliah...</p>

    <!-- Menampilkan pesan kesalahan halaman -->
    <p v-else-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </p>

    <!-- Menampilkan detail mata kuliah -->
    <template v-else-if="subject">
      <div class="page-header">
        <div>
          <h1>{{ subject.name }}</h1>
          <p>{{ subject.description || 'Belum ada deskripsi.' }}</p>
        </div>
      </div>

      <!-- Bagian catatan materi -->
      <div class="content-card">
        <div class="card-header">
          <h2>Catatan Materi</h2>

          <button
            v-if="!showNoteForm"
            class="add-button"
            @click="openNoteForm"
          >
            + Tambah Catatan
          </button>
        </div>

        <!-- Form tambah catatan -->
        <form v-if="showNoteForm" class="note-form" @submit.prevent="saveNote">
          <div class="form-group">
            <label for="note-title">Judul Catatan</label>
            <input
              id="note-title"
              v-model="noteTitle"
              type="text"
              placeholder="Masukkan judul catatan"
            />
          </div>

          <div class="form-group">
            <label for="note-content">Isi Catatan</label>
            <textarea
              id="note-content"
              v-model="noteContent"
              rows="5"
              placeholder="Tuliskan materi pembelajaran..."
            ></textarea>
          </div>

          <p v-if="noteError" class="error-message">
            {{ noteError }}
          </p>

          <div class="form-actions">
            <button
              type="button"
              class="cancel-button"
              @click="closeNoteForm"
            >
              Batal
            </button>

            <button type="submit" class="add-button" :disabled="isSaving">
              {{ isSaving ? 'Menyimpan...' : 'Simpan Catatan' }}
            </button>
          </div>
        </form>

        <p v-if="noteError && !showNoteForm" class="error-message">
          {{ noteError }}
        </p>

        <!-- Menampilkan daftar catatan -->
        <div v-if="notes.length > 0" class="note-list">
          <div
            v-for="note in notes"
            :key="note.id"
            class="note-item"
          >
            <!-- Form edit catatan -->
            <form
              v-if="editingNoteId === note.id"
              class="note-form"
              @submit.prevent="updateNote(note.id)"
            >
              <div class="form-group">
                <label :for="`edit-title-${note.id}`">Judul Catatan</label>
                <input
                  :id="`edit-title-${note.id}`"
                  v-model="editTitle"
                  type="text"
                />
              </div>

              <div class="form-group">
                <label :for="`edit-content-${note.id}`">Isi Catatan</label>
                <textarea
                  :id="`edit-content-${note.id}`"
                  v-model="editContent"
                  rows="5"
                ></textarea>
              </div>

              <div class="form-actions">
                <button
                  type="button"
                  class="cancel-button"
                  @click="cancelEdit"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  class="add-button"
                  :disabled="isUpdating"
                >
                  {{ isUpdating ? 'Menyimpan...' : 'Simpan Perubahan' }}
                </button>
              </div>
            </form>

            <!-- Tampilan catatan biasa -->
            <template v-else>
              <h3>{{ note.title }}</h3>
              <p>{{ note.content }}</p>

              <div class="note-actions">
                <button class="edit-button" @click="openEditForm(note)">
                  Edit
                </button>

                <button
                  class="delete-button"
                  @click="deleteNote(note.id)"
                >
                  Hapus
                </button>
              </div>

              <!-- Dokumentasi foto untuk catatan ini -->
              <div class="photo-section">
                <h4>Dokumentasi Pembelajaran</h4>

                <div class="photo-upload">
                  <input
                    :id="`photo-${note.id}`"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    @change="selectPhoto(note.id, $event)"
                  />

                  <button
                    class="add-button"
                    :disabled="uploadingNoteId === note.id || !selectedPhotos[note.id]"
                    @click="uploadPhoto(note.id)"
                  >
                    {{
                      uploadingNoteId === note.id
                        ? 'Mengunggah...'
                        : 'Upload Foto'
                    }}
                  </button>
                </div>

                <p v-if="photoError" class="error-message">
                  {{ photoError }}
                </p>

                <!-- Menampilkan daftar foto -->
                <div
                  v-if="notePhotos[note.id]?.length"
                  class="photo-list"
                >
                  <div
                    v-for="photo in notePhotos[note.id]"
                    :key="photo.id"
                    class="photo-item"
                  >
                    <!-- Menampilkan foto yang bisa diklik untuk diperbesar -->
                    <img
                      :src="photo.url"
                      :alt="`Dokumentasi ${note.title}`"
                      @click="openPhoto(photo.url)"
                      title="Klik untuk memperbesar"
                    />

                    <button
                      class="delete-button"
                      @click="deletePhoto(note.id, photo.id)"
                    >
                      Hapus Foto
                    </button>
                  </div>
                </div>

                <p
                  v-else
                  class="empty-message"
                >
                  Belum ada dokumentasi foto untuk catatan ini.
                </p>
              </div>
            </template>
          </div>
        </div>

        <p v-else-if="!showNoteForm" class="empty-message">
          Belum ada catatan materi.
        </p>
      </div>
    </template>
  </section>
  <!-- Tampilan foto dalam ukuran besar -->
  <div
    v-if="previewPhoto"
    class="photo-modal"
    @click="closePhoto"
  >
    <!-- Tombol untuk menutup preview -->
    <button
      class="close-preview"
      @click.stop="closePhoto"
    >
      &times;
    </button>

    <!-- Foto yang diperbesar -->
    <img
      :src="previewPhoto"
      alt="Preview dokumentasi"
      @click.stop
    />
  </div>
</template>

<style scoped>
/* Mengatur halaman detail */
.detail-page {
  width: 100%;
}

/* Mengatur judul halaman */
.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  color: #302b2a;
  font-size: 24px;
  font-weight: 700;
}

.page-header p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}

/* Mengatur kartu konten */
.content-card {
  margin-bottom: 20px;
  padding: 24px;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
  background: #ffffff;
}

/* Mengatur judul dan tombol kartu */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.content-card h2 {
  color: #302b2a;
  font-size: 18px;
}

/* Mengatur tombol utama */
.add-button {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: #922f3d;
  color: #ffffff;
  cursor: pointer;
}

.add-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Mengatur form */
.note-form {
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.form-group label {
  color: #302b2a;
  font-size: 14px;
  font-weight: 600;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  color: #302b2a;
  font: inherit;
}

.form-group textarea {
  resize: vertical;
}

/* Mengatur tombol form */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel-button {
  padding: 10px 16px;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  background: #ffffff;
  color: #302b2a;
  cursor: pointer;
}

/* Mengatur daftar catatan */
.note-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.note-item {
  padding: 16px;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  background: #fffdfb;
}

.note-item h3 {
  margin-bottom: 8px;
  color: #302b2a;
  font-size: 16px;
}

.note-item p,
.empty-message {
  color: #77716b;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
}

/* Mengatur tombol edit dan hapus */
.note-actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}

.edit-button,
.delete-button {
  padding: 7px 13px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.edit-button {
  background: #f5e8e9;
  color: #922f3d;
}

.delete-button {
  background: #fbeaea;
  color: #c0392b;
}

/* Mengatur bagian dokumentasi foto */
.photo-section {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e5e1dc;
}

.photo-section h4 {
  margin-bottom: 12px;
  color: #302b2a;
  font-size: 15px;
}

/* Mengatur input dan tombol upload */
.photo-upload {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}

.photo-upload input {
  max-width: 100%;
  color: #77716b;
  font-size: 13px;
}

/* Mengatur daftar dokumentasi */
.photo-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 14px;
  margin-top: 16px;
}

.photo-item {
  overflow: hidden;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  background: #ffffff;
}

/* Mengatur foto dokumentasi */
.photo-item img {
  display: block;
  width: 100%;
  height: 150px;
  object-fit: cover;
  cursor: zoom-in;
  transition: transform 0.2s;
}

.photo-item .delete-button {
  margin: 10px;
}

/* Mengatur latar belakang preview */
.photo-modal {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px;
  background: rgba(0, 0, 0, 0.85);
  cursor: zoom-out;
}

/* Mengatur ukuran foto preview */
.photo-modal img {
  max-width: 90%;
  max-height: 85vh;
  object-fit: contain;
  border-radius: 8px;
  cursor: default;
}

/* Mengatur tombol tutup preview */
.close-preview {
  position: absolute;
  top: 20px;
  right: 30px;
  border: none;
  background: transparent;
  color: white;
  font-size: 36px;
  cursor: pointer;
}

/* Mengatur pesan kesalahan */
.error-message {
  margin-bottom: 12px;
  color: #c0392b;
}

/* Mengatur tampilan layar kecil */
@media (max-width: 600px) {
  .card-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .photo-upload {
    align-items: flex-start;
    flex-direction: column;
  }

  .photo-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
