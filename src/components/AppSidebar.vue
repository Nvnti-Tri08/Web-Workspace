<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <aside class="sidebar">
    <div class="logo">
      <h2>Study Planner</h2>
    </div>

    <nav class="menu">
      <RouterLink to="/" class="menu-item">
        Dashboard
      </RouterLink>

      <RouterLink to="/subjects" class="menu-item">
        Mata Kuliah
      </RouterLink>

      <RouterLink to="/schedule" class="menu-item">
        Jadwal
      </RouterLink>

      <RouterLink to="/tasks" class="menu-item">
        Tugas
      </RouterLink>

      <RouterLink to="/history" class="menu-item">
        Riwayat Belajar
      </RouterLink>

      <RouterLink to="/profile" class="menu-item">
        Profil
      </RouterLink>
    </nav>

    <button class="logout-button">
      Logout
    </button>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 250px;
  min-height: 100vh;
  padding: 24px 16px;
  background: #ffffff;
  border-right: 1px solid #eee8e7;
  display: flex;
  flex-direction: column;
}

.logo {
  padding: 8px 12px 32px;
  color: #922f3d;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.menu-item {
  padding: 12px;
  border-radius: 8px;
  color: #665b59;
  text-decoration: none;
}

.menu-item:hover,
.menu-item.router-link-active {
  background: #f7e9ea;
  color: #922f3d;
}

.logout-button {
  margin-top: auto;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #922f3d;
  cursor: pointer;
}

.logout-button:hover {
  background: #f7e9ea;
}
</style>
