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
    // Mengambil daftar mata kuliah dari backend
    const response = await fetch('/api/subjects')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal mengambil data.')
    }

    // Mencari mata kuliah sesuai ID pada URL
    subject.value = result.subjects.find(
      (item: { id: string }) => item.id === subjectId,
    ) || null

    // Memeriksa apakah mata kuliah ditemukan
    if (!subject.value) {
      errorMessage.value = 'Mata kuliah tidak ditemukan.'
      return
    }

    // Mengambil catatan setelah mata kuliah ditemukan
    await fetchNotes()
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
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

  // Menyimpan daftar catatan ke halaman
  notes.value = result.notes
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
  // Memeriksa kelengkapan input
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

    // Mengosongkan dan menutup form
    closeNoteForm()
  } catch (error) {
    noteError.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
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
  // Memeriksa kelengkapan input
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

    // Memperbarui daftar catatan
    await fetchNotes()

    // Menutup form edit
    cancelEdit()
  } catch (error) {
    noteError.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
  } finally {
    isUpdating.value = false
  }
}

// Menghapus catatan
async function deleteNote(noteId: string) {
  // Meminta konfirmasi sebelum menghapus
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
  } catch (error) {
    noteError.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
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

          <!-- Tombol membuka form catatan -->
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

          <!-- Menampilkan pesan kesalahan form -->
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

            <button
              type="submit"
              class="add-button"
              :disabled="isSaving"
            >
              {{ isSaving ? 'Menyimpan...' : 'Simpan Catatan' }}
            </button>
          </div>
        </form>

        <!-- Menampilkan pesan kesalahan edit atau hapus -->
        <p v-if="noteError && !showNoteForm" class="error-message">
          {{ noteError }}
        </p>

        <!-- Menampilkan catatan jika tersedia -->
        <div v-if="notes.length > 0" class="note-list">
          <div
            v-for="note in notes"
            :key="note.id"
            class="note-item"
          >
            <!-- Menampilkan form ketika catatan sedang diedit -->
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

            <!-- Menampilkan catatan dalam mode biasa -->
            <template v-else>
              <h3>{{ note.title }}</h3>
              <p>{{ note.content }}</p>

              <!-- Tombol edit dan hapus catatan -->
              <div class="note-actions">
                <button
                  class="edit-button"
                  @click="openEditForm(note)"
                >
                  Edit
                </button>

                <button
                  class="delete-button"
                  @click="deleteNote(note.id)"
                >
                  Hapus
                </button>
              </div>
            </template>
          </div>
        </div>

        <!-- Menampilkan pesan jika belum ada catatan -->
        <p v-else-if="!showNoteForm" class="empty-message">
          Belum ada catatan materi.
        </p>
      </div>

      <!-- Bagian dokumentasi pembelajaran -->
      <div class="content-card">
        <h2>Dokumentasi Pembelajaran</h2>
        <p>Belum ada dokumentasi foto.</p>
      </div>
    </template>
  </section>
</template>

<style scoped>
/* Mengatur halaman detail */
.detail-page {
  width: 100%;
}

/* Mengatur bagian judul halaman */
.page-header {
  margin-bottom: 24px;
}

/* Mengatur judul mata kuliah */
.page-header h1 {
  color: #302b2a;
  font-size: 24px;
  font-weight: 700;
}

/* Mengatur deskripsi mata kuliah */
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

/* Mengatur bagian judul dan tombol */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

/* Mengatur judul kartu */
.content-card h2 {
  color: #302b2a;
  font-size: 18px;
}

/* Mengatur tombol tambah dan simpan */
.add-button {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: #922f3d;
  color: #ffffff;
  cursor: pointer;
}

/* Mengatur kondisi tombol nonaktif */
.add-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Mengatur form catatan */
.note-form {
  margin-bottom: 20px;
}

/* Mengatur setiap kelompok input */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

/* Mengatur label input */
.form-group label {
  color: #302b2a;
  font-size: 14px;
  font-weight: 600;
}

/* Mengatur input dan textarea */
.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  color: #302b2a;
  font: inherit;
}

/* Mengatur textarea */
.form-group textarea {
  resize: vertical;
}

/* Mengatur tombol form */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* Mengatur tombol batal */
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

/* Mengatur setiap catatan */
.note-item {
  padding: 16px;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  background: #fffdfb;
}

/* Mengatur judul catatan */
.note-item h3 {
  margin-bottom: 8px;
  color: #302b2a;
  font-size: 16px;
}

/* Mengatur isi catatan */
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

/* Mengatur tombol edit */
.edit-button,
.delete-button {
  padding: 7px 13px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

/* Mengatur warna tombol edit */
.edit-button {
  background: #f5e8e9;
  color: #922f3d;
}

/* Mengatur warna tombol hapus */
.delete-button {
  background: #fbeaea;
  color: #c0392b;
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
}
</style>
