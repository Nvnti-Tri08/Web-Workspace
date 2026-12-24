<script setup lang="ts">
// Mengambil data pengguna yang sedang login
const savedUser = localStorage.getItem('study-planner-user')

// Menyiapkan informasi profil pengguna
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

// Mengambil huruf pertama nama untuk avatar
const userInitial = userName.charAt(0).toUpperCase()
</script>

<template>
  <!-- Header bagian atas aplikasi -->
  <header class="header">
    <!-- Mengatur posisi tombol notifikasi dan profil -->
    <div class="header-actions">
      <!-- Tombol notifikasi -->
      <button class="notification-button" aria-label="Notifikasi">
        <!-- Ikon lonceng notifikasi -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        <!-- Titik penanda notifikasi -->
        <span class="notification-dot"></span>
      </button>

      <!-- Menampilkan informasi profil pengguna -->
      <div class="profile">
        <div class="profile-avatar">{{ userInitial }}</div>
        <span>{{ userName }}</span>
      </div>
    </div>
  </header>
</template>

<style scoped>
/* Mengatur tampilan utama header */
.header {
  height: 80px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  background: #ffffff;
  border-bottom: 1px solid #e5e1dc;
}

/* Mengatur posisi dan jarak elemen header */
.header-actions {
  display: flex;
  align-items: center;
  gap: 28px;
}

/* Mengatur tampilan tombol notifikasi */
.notification-button {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #302b2a;
  cursor: pointer;
  transition: background 0.2s ease;
}

/* Memberikan efek saat tombol notifikasi diarahkan */
.notification-button:hover {
  background: #f1efeb;
}

/* Mengatur titik penanda notifikasi */
.notification-dot {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #5b1825;
}

/* Mengatur posisi informasi profil */
.profile {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #302b2a;
  font-size: 14px;
  font-weight: 600;
}

/* Mengatur bentuk dan tampilan avatar */
.profile-avatar {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #5b1825;
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
}

/* Mengatur tampilan header pada layar kecil */
@media (max-width: 768px) {
  .header {
    width: 100%;
    height: 64px;
    padding: 0 16px;
  }

  .header-actions {
    gap: 18px;
  }

  .profile {
    gap: 8px;
  }

  .profile-avatar {
    width: 34px;
    height: 34px;
  }
}
</style>
