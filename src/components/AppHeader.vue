<template>
  <header class="header">
    <div class="header-actions">
      <button class="notification-button" aria-label="Notifikasi">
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
        <span class="notification-dot"></span>
      </button>

      <div class="profile">
        <div class="profile-avatar">A</div>
        <span>Asa</span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  height: 80px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  background: #ffffff;
  border-bottom: 1px solid #eee8e7;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 28px;
}

.notification-button {
  position: relative;
  display: flex;
  border: none;
  background: transparent;
  color: #77716b;
  cursor: pointer;
}

.notification-dot {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #922f3d;
}

.profile {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #33302e;
}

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

@media (max-width: 768px) {
  .header {
    width: 100%;
    height: 64px;
    padding: 0 16px;
    box-sizing: border-box;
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
