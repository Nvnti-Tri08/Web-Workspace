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

      <!-- Informasi profil pengguna -->
      <div class="profile">
        <div class="profile-avatar">A</div>
        <span>Asa</span>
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
  border-bottom: 1px solid #eee8e7;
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
  border: none;
  background: transparent;
  color: #77716b;
  cursor: pointer;
}

/* Mengatur titik penanda notifikasi */
.notification-dot {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #922f3d;
}

/* Mengatur posisi informasi profil */
.profile {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #33302e;
}

/* Mengatur bentuk dan tampilan avatar */
.profile-avatar {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f7e9ea;
  color: #922f3d;
  font-weight: 600;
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
