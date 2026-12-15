<script setup lang="ts">
import { ref } from 'vue'

// Menyimpan kondisi apakah form sedang ditampilkan
const showForm = ref(false)

// Menyimpan sementara nama mata kuliah yang diinput
const subjectName = ref('')

// Menyimpan sementara deskripsi mata kuliah yang diinput
const subjectDescription = ref('')

// Fungsi untuk membuka form tambah mata kuliah
function openForm() {
  showForm.value = true
}

// Fungsi untuk menutup form dan mengosongkan input
function closeForm() {
  showForm.value = false
  subjectName.value = ''
  subjectDescription.value = ''
}
</script>

<template>
  <!-- Bagian utama halaman mata kuliah -->
  <section class="subjects-page">
    <!-- Bagian header yang berisi judul dan tombol tambah -->
    <div class="page-header">
      <!-- Pembungkus judul dan deskripsi halaman -->
      <div>
        <h1>Mata Kuliah</h1>
        <p>Kelola mata kuliah dan catatan pembelajaranmu.</p>
      </div>

      <!-- Tombol untuk menampilkan form tambah mata kuliah -->
      <button class="add-button" @click="openForm">
        + Tambah Mata Kuliah
      </button>
    </div>

    <!-- Form hanya ditampilkan jika showForm bernilai true -->
    <div v-if="showForm" class="form-card">
      <!-- Judul form tambah mata kuliah -->
      <h3>Tambah Mata Kuliah</h3>

      <!-- Form untuk mengisi data mata kuliah -->
      <!-- .prevent mencegah halaman melakukan submit secara otomatis -->
      <form @submit.prevent>
        <!-- Kelompok input untuk nama mata kuliah -->
        <div class="form-group">
          <label for="subject-name">Nama Mata Kuliah</label>

          <!-- v-model menghubungkan input dengan variabel subjectName -->
          <input
            id="subject-name"
            v-model="subjectName"
            type="text"
            placeholder="Contoh: Pemrograman Web"
          />
        </div>

        <!-- Kelompok input untuk deskripsi mata kuliah -->
        <div class="form-group">
          <label for="subject-description">Deskripsi (Opsional)</label>

          <!-- v-model menghubungkan textarea dengan variabel subjectDescription -->
          <textarea
            id="subject-description"
            v-model="subjectDescription"
            placeholder="Tambahkan deskripsi mata kuliah"
            rows="3"
          ></textarea>
        </div>

        <!-- Pembungkus tombol batal dan simpan -->
        <div class="form-actions">
          <!-- Tombol untuk menutup form tanpa menyimpan -->
          <button
            type="button"
            class="cancel-button"
            @click="closeForm"
          >
            Batal
          </button>

          <!-- Tombol untuk mengirim form -->
          <!-- Saat ini belum ada fungsi penyimpanan data -->
          <button type="submit" class="save-button">
            Simpan
          </button>
        </div>
      </form>
    </div>

    <!-- Tampilan kosong muncul jika form tidak sedang ditampilkan -->
    <div v-else class="empty-state">
      <!-- Judul ketika belum ada mata kuliah -->
      <h3>Belum ada mata kuliah</h3>

      <!-- Pesan untuk mengajak pengguna menambahkan mata kuliah -->
      <p>Tambahkan mata kuliah untuk mulai mengatur kegiatan belajarmu.</p>
    </div>
  </section>
</template>

<style scoped>
/* Mengatur ukuran utama halaman mata kuliah */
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
  color: #33302e;
  font-size: 24px;
}

/* Mengatur tampilan deskripsi di bawah judul */
.page-header p {
  margin-top: 8px;
  color: #77716b;
}

/* Mengatur tampilan tombol tambah mata kuliah */
.add-button {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: #922f3d;
  color: #ffffff;
  cursor: pointer;
}

/* Mengatur tampilan kotak form */
.form-card {
  padding: 24px;
  border: 1px solid #eee8e7;
  border-radius: 12px;
  background: #ffffff;
}

/* Mengatur judul di dalam form */
.form-card h3 {
  margin-bottom: 20px;
  color: #33302e;
  font-size: 18px;
}

/* Memberi jarak antara kelompok input */
.form-group {
  margin-bottom: 16px;
}

/* Mengatur tampilan label input */
.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #33302e;
  font-size: 14px;
}

/* Mengatur tampilan kolom input dan textarea */
.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #eee8e7;
  border-radius: 8px;
  outline: none;
  font: inherit;
}

/* Mengubah warna border saat kolom input dipilih */
.form-group input:focus,
.form-group textarea:focus {
  border-color: #922f3d;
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
  cursor: pointer;
}

/* Mengatur warna tombol batal */
.cancel-button {
  background: #f5f3f1;
  color: #33302e;
}

/* Mengatur warna tombol simpan */
.save-button {
  background: #922f3d;
  color: #ffffff;
}

/* Mengatur tampilan ketika belum ada data mata kuliah */
.empty-state {
  padding: 48px 24px;
  border: 1px solid #eee8e7;
  border-radius: 12px;
  background: #ffffff;
  text-align: center;
}

/* Mengatur tampilan judul pada kondisi kosong */
.empty-state h3 {
  color: #33302e;
  font-size: 18px;
}

/* Mengatur tampilan deskripsi pada kondisi kosong */
.empty-state p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}
</style>
