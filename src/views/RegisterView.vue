<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

// Menyimpan nama, email, dan password yang dimasukkan pengguna
const name = ref('')
const email = ref('')
const password = ref('')
</script>

<template>
  <!-- Bagian utama halaman registrasi -->
  <section class="register-page">
    <!-- Kotak utama yang membungkus form registrasi -->
    <div class="register-card">
      <!-- Judul dan deskripsi halaman -->
      <div class="register-header">
        <h1>Buat Akun</h1>
        <p>Daftar untuk mulai menggunakan Study Planner.</p>
      </div>

      <!-- Form untuk memasukkan data registrasi -->
      <form @submit.prevent>
        <!-- Kelompok input nama -->
        <div class="form-group">
          <label for="name">Nama Lengkap</label>
          <input
            id="name"
            v-model="name"
            type="text"
            placeholder="Masukkan nama lengkap"
            required
          />
        </div>

        <!-- Kelompok input email -->
        <div class="form-group">
          <label for="email">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="Masukkan email"
            required
          />
        </div>

        <!-- Kelompok input password -->
        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="Masukkan password"
            required
          />
        </div>

        <!-- Tombol untuk mengirim data registrasi -->
        <button type="submit" class="register-button">
          Daftar
        </button>
      </form>

      <!-- Tautan menuju halaman login -->
      <p class="login-link">
        Sudah punya akun?
        <RouterLink to="/login">Masuk sekarang</RouterLink>
      </p>
    </div>
  </section>
</template>

<style scoped>
/* Mengatur posisi halaman registrasi di tengah layar */
.register-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 24px;
  background: #ffffff;
}

/* Mengatur kotak utama form registrasi */
.register-card {
  width: 100%;
  max-width: 420px;
  padding: 32px;
  border: 1px solid #eee8e7;
  border-radius: 12px;
  background: #ffffff;
}

/* Mengatur judul dan deskripsi registrasi */
.register-header {
  margin-bottom: 28px;
  text-align: center;
}

/* Mengatur tampilan judul halaman */
.register-header h1 {
  color: #922f3d;
  font-size: 26px;
}

/* Mengatur tampilan deskripsi halaman */
.register-header p {
  margin-top: 8px;
  color: #77716b;
  font-size: 14px;
}

/* Memberi jarak antara kelompok input */
.form-group {
  margin-bottom: 18px;
}

/* Mengatur tampilan label input */
.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #33302e;
  font-size: 14px;
}

/* Mengatur tampilan kolom input */
.form-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid #eee8e7;
  border-radius: 8px;
  outline: none;
  font: inherit;
}

/* Mengubah warna border saat input dipilih */
.form-group input:focus {
  border-color: #922f3d;
}

/* Mengatur tampilan tombol daftar */
.register-button {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: #922f3d;
  color: #ffffff;
  cursor: pointer;
}

/* Mengatur teks menuju halaman login */
.login-link {
  margin-top: 24px;
  color: #77716b;
  font-size: 14px;
  text-align: center;
}

/* Mengatur tampilan tautan login */
.login-link a {
  color: #922f3d;
  text-decoration: none;
}
</style>
