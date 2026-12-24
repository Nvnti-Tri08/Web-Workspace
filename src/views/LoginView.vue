<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

// Menggunakan router untuk berpindah halaman
const router = useRouter()

// Menyimpan email dan password yang dimasukkan pengguna
const email = ref('')
const password = ref('')

// Menyimpan status proses login
const isLoading = ref(false)

// Menyimpan pesan hasil login
const message = ref('')

// Menyimpan status keberhasilan login
const isSuccess = ref(false)

// Menangani proses login pengguna
async function login() {
  // Mengaktifkan status loading
  isLoading.value = true

  // Mengosongkan pesan sebelumnya
  message.value = ''

  try {
    // Mengirim email dan password ke backend
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value,
      }),
    })

    // Mengambil hasil respons dari backend
    const result = await response.json()

    // Memeriksa apakah login berhasil
    if (!response.ok) {
      throw new Error(result.pesan || 'Login gagal.')
    }

    // Menampilkan pesan berhasil
    isSuccess.value = true
    message.value = result.pesan

    // Menyimpan informasi pengguna yang berhasil login
    localStorage.setItem(
      'study-planner-user',
      JSON.stringify(result.user),
    )

    // Mengarahkan pengguna ke Dashboard
    await router.push('/')
  } catch (error) {
    // Menampilkan pesan jika login gagal
    isSuccess.value = false
    message.value =
      error instanceof Error
        ? error.message
        : 'Terjadi kesalahan.'
  } finally {
    // Menonaktifkan status loading
    isLoading.value = false
  }
}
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
      <form @submit.prevent="login">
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

        <!-- Menampilkan pesan hasil login -->
        <p
          v-if="message"
          class="login-message"
          :class="{ success: isSuccess, error: !isSuccess }"
        >
          {{ message }}
        </p>

        <!-- Tombol untuk mengirim data login -->
        <button
          type="submit"
          class="login-button"
          :disabled="isLoading"
        >
          {{ isLoading ? 'Loading...' : 'Masuk' }}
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
  background: #f1efeb;
}

/* Mengatur kotak utama form login */
.login-card {
  width: 100%;
  max-width: 420px;
  padding: 36px;
  border: 1px solid #e5e1dc;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 8px 24px rgba(48, 43, 42, 0.05);
}

/* Mengatur judul dan deskripsi login */
.login-header {
  margin-bottom: 28px;
  text-align: center;
}

/* Mengatur tampilan judul aplikasi */
.login-header h1 {
  color: #5b1825;
  font-size: 26px;
  font-weight: 800;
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
  color: #302b2a;
  font-size: 14px;
  font-weight: 600;
}

/* Mengatur tampilan kolom email dan password */
.form-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e1dc;
  border-radius: 8px;
  outline: none;
  background: #ffffff;
  color: #302b2a;
  font: inherit;
  transition: border-color 0.2s ease;
}

/* Mengubah warna border saat input dipilih */
.form-group input:focus {
  border-color: #5b1825;
}

/* Mengatur tampilan tombol masuk */
.login-button {
  width: 100%;
  padding: 13px;
  border: none;
  border-radius: 8px;
  background: #5b1825;
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

/* Memberikan efek saat tombol diarahkan */
.login-button:hover:not(:disabled) {
  background: #3d101a;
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
  color: #5b1825;
  font-weight: 600;
  text-decoration: none;
}

/* Memberikan efek saat tautan diarahkan */
.register-link a:hover {
  text-decoration: underline;
}

/* Mengatur tampilan pesan login */
.login-message {
  margin-bottom: 16px;
  font-size: 14px;
  text-align: center;
}

/* Pesan ketika login berhasil */
.login-message.success {
  color: #198754;
}

/* Pesan ketika login gagal */
.login-message.error {
  color: #dc3545;
}

/* Mengatur tombol ketika proses login berjalan */
.login-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Menyesuaikan tampilan pada layar kecil */
@media (max-width: 480px) {
  .login-card {
    padding: 28px 22px;
  }
}
</style>
