<script setup lang="ts">
import { ref } from 'vue'

// Menyimpan email dan password yang dimasukkan pengguna
const email = ref('')
const password = ref('')
</script>

<template>
  <!-- Bagian utama halaman login -->
  <section class="login-page">
    <!-- Kotak yang membungkus form login -->
    <div class="login-card">
      <!-- Judul dan deskripsi halaman -->
      <div class="login-header">
        <h1>Study Planner</h1>
        <p>Masuk untuk mengelola kegiatan belajarmu.</p>
      </div>

      <!-- Form untuk memasukkan data login -->
      <form @submit.prevent>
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

        <!-- Tombol untuk mengirim data login -->
        <button type="submit" class="login-button">
          Masuk
        </button>
      </form>

      <!-- Tautan menuju halaman registrasi -->
      <p class="register-link">
        Belum punya akun?
        <RouterLink to="/register">Daftar sekarang</RouterLink>
      </p>
    </div>
  </section>
</template>

<style scoped>
/* Mengatur posisi halaman login di tengah layar */
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 24px;
  background: #ffffff;
}

/* Mengatur kotak utama form login */
.login-card {
  width: 100%;
  max-width: 420px;
  padding: 32px;
  border: 1px solid #eee8e7;
  border-radius: 12px;
  background: #ffffff;
}

/* Mengatur judul dan deskripsi login */
.login-header {
  margin-bottom: 28px;
  text-align: center;
}

/* Mengatur tampilan judul aplikasi */
.login-header h1 {
  color: #922f3d;
  font-size: 26px;
}

/* Mengatur tampilan deskripsi login */
.login-header p {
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

/* Mengatur tampilan kolom email dan password */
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

/* Mengatur tampilan tombol masuk */
.login-button {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: #922f3d;
  color: #ffffff;
  cursor: pointer;
}

/* Mengatur teks menuju halaman registrasi */
.register-link {
  margin-top: 24px;
  color: #77716b;
  font-size: 14px;
  text-align: center;
}

/* Mengatur tampilan tautan registrasi */
.register-link a {
  color: #922f3d;
  text-decoration: none;
}
</style>
