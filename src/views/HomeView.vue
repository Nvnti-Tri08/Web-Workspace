<script setup lang="ts">
// Mengambil informasi pengguna yang sedang login
const savedUser = localStorage.getItem('study-planner-user')

// Menyiapkan nama pengguna
let userName = 'Pengguna'

// Membaca nama pengguna dari localStorage
if (savedUser) {
  try {
    const user = JSON.parse(savedUser)

    if (typeof user.name === 'string' && user.name.trim()) {
      userName = user.name.trim()
    }
  } catch {
    // Menggunakan nama default jika data tidak bisa dibaca
  }
}

// Menyiapkan pesan penyemangat
const messages = [
  'Tidak perlu terburu-buru. Setiap langkah kecil tetap berarti.',
  'Percayalah pada dirimu sendiri dan kemampuanmu.',
  'Hari ini adalah kesempatan baru untuk menjadi lebih baik.',
  'Jangan menyerah hanya karena prosesnya terasa sulit.',
  'Tidak harus sempurna, yang penting terus berusaha.',
]

// Memilih pesan secara acak
const randomIndex = Math.floor(Math.random() * messages.length)
const motivationMessage = messages[randomIndex]
</script>

<template>
  <!-- Halaman utama Dashboard -->
  <div class="dashboard">

    <!-- Kartu sambutan dan ilustrasi -->
    <section class="welcome-section">

      <!-- Teks sambutan pengguna -->
      <div class="welcome-text">
        <span class="welcome-label">DASHBOARD</span>
        <h1>Selamat datang, {{ userName }}!</h1>
        <p>Mari mulai hari ini dengan langkah yang lebih terarah.</p>
      </div>

      <!-- Ilustrasi kopi dan buku -->
      <div class="illustration-area">
        <img
          src="/images/coffee-books.png"
          alt="Ilustrasi kopi dan tumpukan buku"
        />
      </div>

    </section>

    <!-- Kartu pesan penyemangat -->
    <section class="motivation-card">
      <div class="motivation-heading">
        <span class="motivation-label">PESAN UNTUKMU</span>
        <span class="sparkle">✦</span>
      </div>

      <p>{{ motivationMessage }}</p>
    </section>

  </div>
</template>

<style scoped>
/* Mengatur halaman utama Dashboard */
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* Mengatur kartu sambutan */
.welcome-section {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 280px;
  padding: 36px;
  overflow: hidden;
  border-radius: 14px;
  background: #45101b;
}

/* Mengatur teks sambutan */
.welcome-text {
  position: relative;
  z-index: 1;
  max-width: 480px;
}

/* Mengatur label Dashboard */
.welcome-label {
  position: relative;
  top: -90px;
  color: #f1dfe2;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
}

/* Mengatur judul sambutan */
.welcome-text h1 {
  margin: 16px 0 10px;
  color: #ffffff;
  font-size: 32px;
  font-weight: 800;
  line-height: 1.3;
}

/* Mengatur teks pendukung sambutan */
.welcome-text p {
  color: #f1dfe2;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.6;
}

/* Mengatur area ilustrasi */
.illustration-area {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 320px;
  height: 300px;
  flex-shrink: 0;
}

/* Mengatur ukuran ilustrasi */
.illustration-area img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Mengatur kartu pesan penyemangat */
.motivation-card {
  padding: 28px;
  border: 1px solid #e5e1dc;
  border-radius: 14px;
  background: #ffffff;
}

/* Mengatur judul kartu pesan */
.motivation-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

/* Mengatur label pesan */
.motivation-label {
  color: #5b1825;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

/* Mengatur dekorasi */
.sparkle {
  color: #5b1825;
  font-size: 22px;
}

/* Mengatur isi pesan */
.motivation-card p {
  color: #302b2a;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.7;
}

/* Menyesuaikan tampilan pada layar HP */
@media (max-width: 768px) {
  .dashboard {
    gap: 20px;
  }

  .welcome-section {
    flex-direction: column;
    align-items: flex-start;
    min-height: auto;
    padding: 24px;
  }

  .welcome-text h1 {
    font-size: 24px;
  }

  .illustration-area {
    align-self: center;
    width: 240px;
    height: 230px;
  }

  .motivation-card {
    padding: 22px;
  }
}
</style>
