<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

// Mengambil fungsi navigasi halaman
const router = useRouter()

// Menyimpan nama, email, dan password yang dimasukkan pengguna
const name = ref('')
const email = ref('')
const password = ref('')

// Menyimpan status proses registrasi
const isLoading = ref(false)

// Menyimpan pesan hasil registrasi
const message = ref('')

// Menyimpan status keberhasilan registrasi
const isSuccess = ref(false)

// Menangani proses registrasi pengguna
async function register() {
  // Mengaktifkan status loading
  isLoading.value = true

  // Mengosongkan pesan sebelumnya
  message.value = ''

  try {
    // Mengirim data registrasi ke backend
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: name.value,
        email: email.value,
        password: password.value,
      }),
    })

    // Mengambil hasil respons dari backend
    const result = await response.json()

    // Memeriksa apakah registrasi berhasil
    if (!response.ok) {
      throw new Error(result.pesan || 'Registrasi gagal.')
    }

    // Menampilkan pesan berhasil
    isSuccess.value = true
    message.value = result.pesan || 'Registrasi berhasil!'

    // Mengosongkan formulir setelah berhasil daftar
    name.value = ''
    email.value = ''
    password.value = ''

    // Memberi waktu agar pesan berhasil terbaca
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Mengarahkan pengguna ke halaman login
    await router.push('/login')

  } catch (error) {
    // Menampilkan pesan jika terjadi kesalahan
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
      <form @submit.prevent="register">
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

        <!-- Menampilkan pesan hasil registrasi -->
        <p
          v-if="message"
          class="register-message"
          :class="{ success: isSuccess, error: !isSuccess }"
        >
          {{ message }}
        </p>

        <!-- Tombol untuk mengirim data registrasi -->
        <button
          type="submit"
          class="register-button"
          :disabled="isLoading"
        >
          {{ isLoading ? 'Sedang mendaftar...' : 'Daftar' }}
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
  background: #f1efeb;
}

/* Mengatur kotak utama form registrasi */
.register-card {
  width: 100%;
  max-width: 420px;
  padding: 36px;
  border: 1px solid #e5e1dc;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 8px 24px rgba(48, 43, 42, 0.05);
}

/* Mengatur judul dan deskripsi registrasi */
.register-header {
  margin-bottom: 28px;
  text-align: center;
}

/* Mengatur tampilan judul halaman */
.register-header h1 {
  color: #5b1825;
  font-size: 26px;
  font-weight: 800;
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
  color: #302b2a;
  font-size: 14px;
  font-weight: 600;
}

/* Mengatur tampilan kolom input */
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

/* Mengatur tampilan tombol daftar */
.register-button {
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
.register-button:hover:not(:disabled) {
  background: #3d101a;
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
  color: #5b1825;
  font-weight: 600;
  text-decoration: none;
}

/* Memberikan efek saat tautan diarahkan */
.login-link a:hover {
  text-decoration: underline;
}

/* Mengatur tampilan pesan registrasi */
.register-message {
  margin-bottom: 16px;
  font-size: 14px;
  text-align: center;
}

/* Pesan ketika registrasi berhasil */
.register-message.success {
  color: #198754;
}

/* Pesan ketika registrasi gagal */
.register-message.error {
  color: #dc3545;
}

/* Mengatur tombol ketika proses registrasi berjalan */
.register-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Menyesuaikan tampilan pada layar kecil */
@media (max-width: 480px) {
  .register-card {
    padding: 28px 22px;
  }
}
</style>
