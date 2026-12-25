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

// Menyimpan status pengambilan data
const isLoading = ref(false)
const errorMessage = ref('')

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
    }
  } catch (error) {
    errorMessage.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
  } finally {
    isLoading.value = false
  }
}

// Mengambil detail ketika halaman dibuka
onMounted(() => {
  fetchSubject()
})
</script>

<template>
  <!-- Bagian utama halaman detail mata kuliah -->
  <section class="detail-page">
    <!-- Menampilkan status loading -->
    <p v-if="isLoading">Memuat detail mata kuliah...</p>

    <!-- Menampilkan pesan kesalahan -->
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
        <h2>Catatan Materi</h2>
        <p>Belum ada catatan materi.</p>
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

/* Mengatur judul kartu */
.content-card h2 {
  margin-bottom: 12px;
  color: #302b2a;
  font-size: 18px;
}

/* Mengatur teks kartu */
.content-card p {
  color: #77716b;
  font-size: 14px;
}

/* Mengatur pesan kesalahan */
.error-message {
  color: #c0392b;
}
</style>
