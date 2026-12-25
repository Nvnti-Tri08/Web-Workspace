<script setup lang="ts">
import { ref, onMounted } from 'vue'

// Mengimpor RouterLink untuk membuka detail mata kuliah
import { RouterLink } from 'vue-router'

// Menyimpan kondisi apakah form sedang ditampilkan
const showForm = ref(false)

// Menyimpan ID mata kuliah yang sedang diedit
const editingSubjectId = ref<string | null>(null)

// Menyimpan input nama dan deskripsi mata kuliah
const subjectName = ref('')
const subjectDescription = ref('')

// Menyimpan pesan kesalahan
const errorMessage = ref('')

// Menyimpan status proses penyimpanan
const isLoading = ref(false)

// Menyimpan status pengambilan data
const isFetching = ref(false)

// Menyimpan daftar mata kuliah dari database
const subjects = ref<
  {
    id: string
    name: string
    description: string | null
  }[]
>([])

// Mengambil daftar mata kuliah dari backend
async function fetchSubjects() {
  isFetching.value = true

  try {
    // Mengambil data mata kuliah dari backend
    const response = await fetch('/api/subjects')
    const result = await response.json()

    // Memeriksa apakah pengambilan data berhasil
    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal mengambil data.')
    }

    // Menyimpan data mata kuliah yang diterima
    subjects.value = result.subjects
    errorMessage.value = ''
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
  } finally {
    isFetching.value = false
  }
}

// Mengambil data ketika halaman pertama kali dibuka
onMounted(() => {
  fetchSubjects()
})

// Membuka form tambah mata kuliah
function openForm() {
  editingSubjectId.value = null
  subjectName.value = ''
  subjectDescription.value = ''
  errorMessage.value = ''
  showForm.value = true
}

// Membuka form untuk mengedit mata kuliah
function openEditForm(subject: {
  id: string
  name: string
  description: string | null
}) {
  editingSubjectId.value = subject.id
  subjectName.value = subject.name
  subjectDescription.value = subject.description || ''
  errorMessage.value = ''
  showForm.value = true
}

// Menutup form dan mengosongkan input
function closeForm() {
  showForm.value = false
  editingSubjectId.value = null
  subjectName.value = ''
  subjectDescription.value = ''
  errorMessage.value = ''
}

// Menyimpan atau memperbarui mata kuliah
async function saveSubject() {
  // Menghapus spasi berlebih dari nama
  const name = subjectName.value.trim()

  // Memeriksa nama mata kuliah
  if (!name) {
    errorMessage.value = 'Nama mata kuliah harus diisi.'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    // Menentukan URL berdasarkan proses tambah atau edit
    const url = editingSubjectId.value
      ? `/api/subjects/${editingSubjectId.value}`
      : '/api/subjects'

    // Menentukan metode request
    const method = editingSubjectId.value ? 'PUT' : 'POST'

    // Mengirim data mata kuliah ke backend
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        description: subjectDescription.value.trim(),
      }),
    })

    const result = await response.json()

    // Memeriksa hasil penyimpanan
    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menyimpan mata kuliah.')
    }

    // Mengambil ulang daftar mata kuliah
    await fetchSubjects()

    // Menutup form setelah berhasil disimpan
    closeForm()
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
  } finally {
    isLoading.value = false
  }
}

// Menghapus mata kuliah dari database
async function deleteSubject(subjectId: string) {
  // Meminta konfirmasi sebelum menghapus
  const confirmed = window.confirm(
    'Yakin ingin menghapus mata kuliah ini?',
  )

  if (!confirmed) return

  try {
    // Mengirim permintaan hapus ke backend
    const response = await fetch(`/api/subjects/${subjectId}`, {
      method: 'DELETE',
    })

    const result = await response.json()

    // Memeriksa hasil penghapusan
    if (!response.ok) {
      throw new Error(result.pesan || 'Gagal menghapus mata kuliah.')
    }

    // Mengambil ulang daftar mata kuliah
    await fetchSubjects()
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
  }
}
</script>

<template>
  <!-- Bagian utama halaman mata kuliah -->
  <section class="subjects-page">
    <!-- Bagian header yang berisi judul dan tombol tambah -->
    <div class="page-header">
      <div>
        <h1>Catatan</h1>
        <p>Kelola mata kuliah, catatan, dan dokumentasi pembelajaranmu.</p>
      </div>

      <!-- Tombol untuk menampilkan form tambah mata kuliah -->
      <button class="add-button" @click="openForm">
        + Tambah Mata Kuliah
      </button>
    </div>

    <!-- Menampilkan form tambah atau edit mata kuliah -->
    <div v-if="showForm" class="form-card">
      <!-- Judul form menyesuaikan proses tambah atau edit -->
      <h3>
        {{ editingSubjectId ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah' }}
      </h3>

      <!-- Form untuk mengisi data mata kuliah -->
      <form @submit.prevent="saveSubject">
        <div class="form-group">
          <label for="subject-name">Nama Mata Kuliah</label>

          <input
            id="subject-name"
            v-model="subjectName"
            type="text"
            placeholder="Contoh: Pemrograman Web"
            required
          />
        </div>

        <div class="form-group">
          <label for="subject-description">Deskripsi (Opsional)</label>

          <textarea
            id="subject-description"
            v-model="subjectDescription"
            placeholder="Tambahkan deskripsi mata kuliah"
            rows="3"
          ></textarea>
        </div>

        <!-- Menampilkan pesan kesalahan -->
        <p v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </p>

        <div class="form-actions">
          <!-- Tombol untuk menutup form -->
          <button
            type="button"
            class="cancel-button"
            @click="closeForm"
          >
            Batal
          </button>

          <!-- Tombol untuk menyimpan perubahan -->
          <button type="submit" class="save-button" :disabled="isLoading">
            {{
              isLoading
                ? 'Menyimpan...'
                : editingSubjectId
                  ? 'Simpan Perubahan'
                  : 'Simpan'
            }}
          </button>
        </div>
      </form>
    </div>

    <!-- Menampilkan daftar mata kuliah -->
    <div v-else-if="isFetching" class="empty-state">
      <p>Memuat mata kuliah...</p>
    </div>

    <!-- Tampilan kosong jika belum ada mata kuliah -->
    <div v-else-if="subjects.length === 0" class="empty-state">
      <h3>Belum ada mata kuliah</h3>
      <p>Tambahkan mata kuliah untuk mulai mengatur kegiatan belajarmu.</p>
    </div>

    <!-- Menampilkan daftar kartu mata kuliah -->
    <div v-else class="subject-list">
      <div
        v-for="subject in subjects"
        :key="subject.id"
        class="subject-card"
      >
        <!-- Membuka halaman detail mata kuliah -->
        <RouterLink
          :to="`/subjects/${subject.id}`"
          class="subject-link"
        >
          <h3>{{ subject.name }}</h3>

          <!-- Menampilkan deskripsi mata kuliah -->
          <p v-if="subject.description">
            {{ subject.description }}
          </p>

          <!-- Pesan jika belum ada deskripsi -->
          <p v-else class="no-description">
            Belum ada deskripsi.
          </p>
        </RouterLink>

        <!-- Tombol untuk mengedit dan menghapus mata kuliah -->
        <div class="subject-actions">
          <button
            type="button"
            class="edit-button"
            @click="openEditForm(subject)"
          >
            Edit
          </button>

          <button
            type="button"
            class="delete-button"
            @click="deleteSubject(subject.id)"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- Menampilkan pesan kesalahan di luar form -->
    <p
      v-if="errorMessage && !showForm"
      class="error-message"
    >
      {{ errorMessage }}
    </p>
  </section>
</template>

<style scoped>
/* Mengatur ukuran utama halaman catatan */
.subjects-page {
  width: 100%;
}

/* Mengatur posisi judul dan tombol pada bagian header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

/* Mengatur tampilan judul halaman */
.page-header h1 {
  color: #302b2a;
  font-size: 24px;
  font-weight: 700;
}

/* Mengatur tampilan deskripsi di bawah judul */
.page-header p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}

/* Mengatur tampilan tombol tambah mata kuliah */
.add-button {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: #5b1825;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

/* Memberikan efek saat tombol diarahkan */
.add-button:hover {
  background: #3d101a;
}

/* Mengatur tampilan kotak form */
.form-card {
  padding: 24px;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
  background: #ffffff;
}

/* Mengatur judul di dalam form */
.form-card h3 {
  margin-bottom: 20px;
  color: #302b2a;
  font-size: 18px;
  font-weight: 700;
}

/* Memberi jarak antara kelompok input */
.form-group {
  margin-bottom: 16px;
}

/* Mengatur tampilan label input */
.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #302b2a;
  font-size: 14px;
  font-weight: 600;
}

/* Mengatur tampilan kolom input dan textarea */
.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  outline: none;
  background: #ffffff;
  color: #302b2a;
  font: inherit;
  transition: border-color 0.2s ease;
}

/* Mengubah warna border saat kolom input dipilih */
.form-group input:focus,
.form-group textarea:focus {
  border-color: #5b1825;
}

/* Mengatur ukuran textarea */
.form-group textarea {
  resize: vertical;
}

/* Mengatur tampilan pesan kesalahan */
.error-message {
  margin-top: 12px;
  color: #c0392b;
  font-size: 14px;
}

/* Mengatur posisi tombol batal dan simpan */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* Mengatur bentuk dasar tombol batal dan simpan */
.cancel-button,
.save-button {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

/* Mengatur warna tombol batal */
.cancel-button {
  background: #f1efeb;
  color: #302b2a;
}

/* Memberikan efek saat tombol batal diarahkan */
.cancel-button:hover {
  background: #e5e1dc;
}

/* Mengatur warna tombol simpan */
.save-button {
  background: #5b1825;
  color: #ffffff;
  transition: background 0.2s ease;
}

/* Memberikan efek saat tombol simpan diarahkan */
.save-button:hover {
  background: #3d101a;
}

/* Mengatur tampilan tombol ketika dinonaktifkan */
.save-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Mengatur daftar kartu mata kuliah */
.subject-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

/* Mengatur tampilan setiap kartu mata kuliah */
.subject-card {
  padding: 20px;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
  background: #ffffff;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

/* Memberikan efek saat kartu diarahkan */
.subject-card:hover {
  border-color: #c9bfc0;
  box-shadow: 0 4px 14px rgba(48, 43, 42, 0.05);
}

/* Mengatur tautan menuju detail mata kuliah */
.subject-link {
  display: block;
  text-decoration: none;
}

/* Mengatur nama mata kuliah pada kartu */
.subject-link h3 {
  color: #302b2a;
  font-size: 17px;
  font-weight: 700;
}

/* Mengatur deskripsi mata kuliah pada kartu */
.subject-link p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}

/* Mengatur teks ketika deskripsi belum tersedia */
.subject-link .no-description {
  font-style: italic;
}

/* Mengatur posisi tombol edit dan hapus */
.subject-actions {
  display: flex;
  gap: 8px;
  margin-top: 18px;
}

/* Mengatur bentuk tombol edit dan hapus */
.edit-button,
.delete-button {
  padding: 8px 14px;
  border: none;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

/* Mengatur warna tombol edit */
.edit-button {
  background: #f1efeb;
  color: #302b2a;
}

/* Mengatur warna tombol hapus */
.delete-button {
  background: #fbe9e9;
  color: #c0392b;
}

/* Mengatur tampilan ketika belum ada data mata kuliah */
.empty-state {
  padding: 48px 24px;
  border: 1px solid #e5e1dc;
  border-radius: 12px;
  background: #ffffff;
  text-align: center;
}

/* Mengatur judul pada kondisi kosong */
.empty-state h3 {
  color: #302b2a;
  font-size: 18px;
  font-weight: 700;
}

/* Mengatur deskripsi pada kondisi kosong */
.empty-state p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}

/* Menyesuaikan tampilan pada layar kecil */
@media (max-width: 600px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .add-button {
    width: 100%;
  }

  .form-card {
    padding: 20px;
  }
}
</style>
